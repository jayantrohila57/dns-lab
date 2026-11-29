package config

import (
	"net"
	"os"
)

type Config struct {
	Host string
	Port string

	DNSHost      string
	DNSPort      string
	DNSHealthURL string
	DNSReadyURL  string
}

func Load() Config {
	return Config{
		Host: getEnv("API_HOST", "127.0.0.1"),
		Port: getEnv("API_PORT", "4000"),

		DNSHost:      getEnv("DNS_HOST", "127.0.0.1"),
		DNSPort:      getEnv("DNS_PORT", "1053"),
		DNSHealthURL: getEnv("DNS_HEALTH_URL", "http://127.0.0.1:8080/health"),
		DNSReadyURL:  getEnv("DNS_READY_URL", "http://127.0.0.1:8181/ready"),
	}
}

func (c Config) Address() string {
	return net.JoinHostPort(c.Host, c.Port)
}

func (c Config) DNSAddress() string {
	return net.JoinHostPort(c.DNSHost, c.DNSPort)
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}

	return fallback
}
