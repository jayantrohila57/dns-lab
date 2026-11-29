package middleware

import (
	"log/slog"
	"net/http"
	"runtime/debug"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/response"
)

func Recovery(log *slog.Logger, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if err := recover(); err != nil {
				if err == http.ErrAbortHandler {
					panic(err)
				}

				log.Error("Request panic recovered",
					"method", r.Method,
					"path", r.URL.Path,
					"error", err,
					"stack", string(debug.Stack()),
				)

				response.Error(
					w,
					http.StatusInternalServerError,
					"Internal server error",
				)
			}
		}()

		next.ServeHTTP(w, r)
	})
}
