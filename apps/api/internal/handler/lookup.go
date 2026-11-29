package handler

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/dns"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/response"
)

type LookupRequest struct {
	Name string `json:"name"`
	Type string `json:"type"`
}

func (h *DNSHandler) Lookup(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 4096)

	var req LookupRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(&req); err != nil {
		response.Error(
			w,
			http.StatusBadRequest,
			"Invalid request body",
		)
		return
	}

	if err := decoder.Decode(new(any)); err != io.EOF {
		response.Error(
			w,
			http.StatusBadRequest,
			"Invalid request body",
		)
		return
	}

	result, err := h.client.Lookup(
		r.Context(),
		req.Name,
		req.Type,
	)

	if err != nil {
		if errors.Is(err, dns.ErrInvalidLookup) {
			response.Error(
				w,
				http.StatusBadRequest,
				err.Error(),
			)
			return
		}

		response.Error(
			w,
			http.StatusBadGateway,
			"DNS lookup failed",
		)
		return
	}

	response.JSON(w, http.StatusOK, result)
}
