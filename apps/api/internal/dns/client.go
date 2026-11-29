package dns

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/jayantrohila57/dns-lab/apps/api/internal/config"
)

type Client struct {
	address    string
	healthURL  string
	readyURL   string
	httpClient *http.Client
}

func NewClient(cfg config.Config) *Client {
	return &Client{
		address:   cfg.DNSAddress(),
		healthURL: cfg.DNSHealthURL,
		readyURL:  cfg.DNSReadyURL,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}

func (c *Client) Health(ctx context.Context) error {
	return c.probe(ctx, c.healthURL)
}

func (c *Client) Ready(ctx context.Context) error {
	return c.probe(ctx, c.readyURL)
}

func (c *Client) probe(ctx context.Context, url string) error {
	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodGet,
		url,
		nil,
	)
	if err != nil {
		return err
	}

	res, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		return fmt.Errorf(
			"CoreDNS returned HTTP %d",
			res.StatusCode,
		)
	}

	return nil
}
