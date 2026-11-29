package handler

import (
	"net/http"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/dns"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/response"
)

type DNSHandler struct {
	client *dns.Client
}

func NewDNSHandler(client *dns.Client) *DNSHandler {
	return &DNSHandler{
		client: client,
	}
}

func (h *DNSHandler) Health(w http.ResponseWriter, r *http.Request) {
	if err := h.client.Health(r.Context()); err != nil {
		response.Error(
			w,
			http.StatusServiceUnavailable,
			"CoreDNS is unhealthy",
		)
		return
	}

	response.JSON(w, http.StatusOK, map[string]string{
		"service": "coredns",
		"status":  "healthy",
	})
}

func (h *DNSHandler) Ready(w http.ResponseWriter, r *http.Request) {
	if err := h.client.Ready(r.Context()); err != nil {
		response.Error(
			w,
			http.StatusServiceUnavailable,
			"CoreDNS is not ready",
		)
		return
	}

	response.JSON(w, http.StatusOK, map[string]string{
		"service": "coredns",
		"status":  "ready",
	})
}
