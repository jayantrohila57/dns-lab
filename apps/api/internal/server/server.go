package server

import (
	"log/slog"
	"net/http"
	"time"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/config"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/dns"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/handler"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/middleware"
)

func New(cfg config.Config, log *slog.Logger) *http.Server {
	mux := http.NewServeMux()
	dnsClient := dns.NewClient(cfg)
	dnsHandler := handler.NewDNSHandler(dnsClient)
	zoneHandler := handler.NewZoneHandler(dns.NewZoneStore(cfg.ZoneDirectory(), dnsClient), log)
	mux.HandleFunc("GET /health", handler.Health)
	mux.HandleFunc("GET /api/dns/health", dnsHandler.Health)
	mux.HandleFunc("GET /api/dns/ready", dnsHandler.Ready)
	mux.HandleFunc("POST /api/dns/lookup", dnsHandler.Lookup)
	mux.HandleFunc("GET /api/dns/zones", zoneHandler.List)
	mux.HandleFunc("GET /api/dns/zones/{zone}", zoneHandler.Get)
	mux.HandleFunc("GET /api/dns/zones/{zone}/records", zoneHandler.Records)
	mux.HandleFunc("POST /api/dns/zones/{zone}/records", zoneHandler.Create)
	mux.HandleFunc("PUT /api/dns/zones/{zone}/records/{id}", zoneHandler.Update)
	mux.HandleFunc("DELETE /api/dns/zones/{zone}/records/{id}", zoneHandler.Delete)
	return &http.Server{Addr: cfg.Address(), Handler: middleware.Logger(log, middleware.Recovery(log, mux)), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 45 * time.Second, IdleTimeout: 60 * time.Second}
}
