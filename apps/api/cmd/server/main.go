package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/config"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/logger"
	"github.com/jayantrohila57/dns-lab/apps/api/internal/server"
)

func main() {
	cfg := config.Load()
	log := logger.New()
	srv := server.New(cfg, log)
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		log.Info("Starting API server", "address", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("Server failed", "error", err)
			os.Exit(1)
		}
	}()
	<-ctx.Done()
	log.Info("Shutting down API server")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 45*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Error("Shutdown failed", "error", err)
		os.Exit(1)
	}
	log.Info("API server stopped gracefully")
}
