package handler

import (
	"net/http"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/response"
)

func Health(w http.ResponseWriter, r *http.Request) {
	response.JSON(w, http.StatusOK, map[string]string{
		"status": "ok",
	})
}
