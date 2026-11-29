package config

func (c Config) ZoneDirectory() string {
	return getEnv("DNS_ZONE_DIR", "../../infra/coredns/zones")
}
