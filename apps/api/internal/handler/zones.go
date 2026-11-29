package handler

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/dns"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/response"
)

type ZoneHandler struct {
	store *dns.ZoneStore
	log   *slog.Logger
}

func NewZoneHandler(store *dns.ZoneStore, log *slog.Logger) *ZoneHandler {
	return &ZoneHandler{store: store, log: log}
}

func (h *ZoneHandler) fail(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, dns.ErrZoneNotFound), errors.Is(err, dns.ErrRecordNotFound):
		response.Error(w, 404, err.Error())
	case errors.Is(err, dns.ErrInvalidRecord):
		response.Error(w, 400, err.Error())
	case errors.Is(err, dns.ErrZoneConflict), errors.Is(err, dns.ErrZoneBusy):
		response.Error(w, 409, err.Error())
	case errors.Is(err, dns.ErrRevision):
		response.Error(w, 412, "Zone changed; reload and retry")
	case errors.Is(err, dns.ErrZoneUnavailable):
		response.Error(w, 503, "CoreDNS zone is unavailable or not synchronized")
	case errors.Is(err, dns.ErrRolledBack):
		h.log.Error("Zone change rolled back", "error", err)
		response.Error(w, 502, "Change failed; previous records restored and verified")
	case errors.Is(err, dns.ErrRecoveryUnverified):
		h.log.Error("Zone recovery unverified", "error", err)
		response.Error(w, 503, "Recovery not verified; inspect server logs and backup before retrying")
	default:
		h.log.Error("Zone operation failed", "error", err)
		response.Error(w, 500, "Zone operation failed")
	}
}
func (h *ZoneHandler) List(w http.ResponseWriter, r *http.Request) {
	zones, err := h.store.List()
	if err != nil {
		h.fail(w, err)
		return
	}
	response.JSON(w, 200, zones)
}
func (h *ZoneHandler) Get(w http.ResponseWriter, r *http.Request) {
	zone, err := h.store.Get(r.PathValue("zone"))
	if err != nil {
		h.fail(w, err)
		return
	}
	w.Header().Set("ETag", `"`+zone.Revision+`"`)
	response.JSON(w, 200, zone.ZoneSummary)
}
func (h *ZoneHandler) Records(w http.ResponseWriter, r *http.Request) {
	zone, err := h.store.Get(r.PathValue("zone"))
	if err != nil {
		h.fail(w, err)
		return
	}
	writeZone(w, 200, zone)
}
func writeZone(w http.ResponseWriter, status int, zone dns.ZoneView) {
	w.Header().Set("ETag", `"`+zone.Revision+`"`)
	response.JSON(w, status, zone)
}
func (h *ZoneHandler) Create(w http.ResponseWriter, r *http.Request) { h.change(w, r, "create") }
func (h *ZoneHandler) Update(w http.ResponseWriter, r *http.Request) { h.change(w, r, "update") }
func (h *ZoneHandler) Delete(w http.ResponseWriter, r *http.Request) { h.change(w, r, "delete") }
func (h *ZoneHandler) change(w http.ResponseWriter, r *http.Request, op string) {
	revision := r.Header.Get("If-Match")
	if revision == "" {
		response.Error(w, 428, "If-Match revision required")
		return
	}
	if len(revision) != 66 || !strings.HasPrefix(revision, `"`) || !strings.HasSuffix(revision, `"`) {
		response.Error(w, 400, "Invalid If-Match revision")
		return
	}
	var in dns.RecordInput
	if op != "delete" {
		r.Body = http.MaxBytesReader(w, r.Body, 8192)
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()
		// Pointers distinguish a missing TTL from a valid TTL of zero.
		var body struct {
			Name  string  `json:"name"`
			Type  string  `json:"type"`
			TTL   *uint32 `json:"ttl"`
			Value string  `json:"value"`
		}
		if err := decoder.Decode(&body); err != nil || body.TTL == nil {
			response.Error(w, 400, "Invalid record body; TTL required")
			return
		}
		if err := decoder.Decode(new(any)); err != io.EOF {
			response.Error(w, 400, "Invalid record body")
			return
		}
		in = dns.RecordInput{Name: body.Name, Type: body.Type, TTL: *body.TTL, Value: body.Value}
	}
	zone, err := h.store.Change(r.Context(), r.PathValue("zone"), revision[1:65], op, r.PathValue("id"), in)
	if err != nil {
		h.fail(w, err)
		return
	}
	status := 200
	if op == "create" {
		status = 201
	}
	writeZone(w, status, zone)
}
