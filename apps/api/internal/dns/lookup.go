package dns

import (
	"context"
	"errors"
	"fmt"
	"net"
	"regexp"
	"strings"
	"time"

	mdns "github.com/miekg/dns"
)

var ErrInvalidLookup = errors.New("invalid DNS lookup")

var validName = regexp.MustCompile(`^[a-zA-Z0-9_.*-]+$`)

type Record struct {
	Name  string `json:"name"`
	Type  string `json:"type"`
	Class string `json:"class"`
	TTL   uint32 `json:"ttl"`
	Value string `json:"value"`
}

type LookupResult struct {
	Name          string   `json:"name"`
	Type          string   `json:"type"`
	Server        string   `json:"server"`
	Protocol      string   `json:"protocol"`
	Status        string   `json:"status"`
	DurationMS    float64  `json:"duration_ms"`
	Authoritative bool     `json:"authoritative"`
	Answers       []Record `json:"answers"`
	Authority     []Record `json:"authority"`
	Additional    []Record `json:"additional"`
}

func normalizeQuestion(name, recordType string) (string, uint16, error) {
	name = strings.TrimSpace(name)
	recordType = strings.ToUpper(strings.TrimSpace(recordType))

	switch recordType {
	case "A", "AAAA", "CNAME", "MX", "TXT",
		"NS", "SOA", "PTR", "SRV", "CAA":
	default:
		return "", 0, fmt.Errorf(
			"%w: unsupported record type",
			ErrInvalidLookup,
		)
	}

	if recordType == "PTR" && net.ParseIP(name) != nil {
		reverse, err := mdns.ReverseAddr(name)
		if err != nil {
			return "", 0, ErrInvalidLookup
		}

		name = reverse
	}

	if name == "" || !validName.MatchString(name) {
		return "", 0, fmt.Errorf(
			"%w: invalid domain name",
			ErrInvalidLookup,
		)
	}

	name = mdns.Fqdn(name)

	if _, ok := mdns.IsDomainName(name); !ok {
		return "", 0, fmt.Errorf(
			"%w: invalid domain name",
			ErrInvalidLookup,
		)
	}

	return name, mdns.StringToType[recordType], nil
}

func (c *Client) Lookup(
	ctx context.Context,
	name string,
	recordType string,
) (*LookupResult, error) {
	name, qtype, err := normalizeQuestion(name, recordType)
	if err != nil {
		return nil, err
	}

	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	message := new(mdns.Msg)
	message.SetQuestion(name, qtype)
	message.RecursionDesired = true
	message.SetEdns0(1232, false)

	start := time.Now()
	protocol := "udp"

	client := &mdns.Client{
		Net:     protocol,
		Timeout: 5 * time.Second,
	}

	result, _, err := client.ExchangeContext(
		ctx,
		message,
		c.address,
	)
	if err != nil {
		return nil, err
	}

	if result.Truncated {
		protocol = "tcp"
		client.Net = protocol

		result, _, err = client.ExchangeContext(
			ctx,
			message,
			c.address,
		)
		if err != nil {
			return nil, err
		}

		if result.Truncated {
			return nil, errors.New("truncated TCP response")
		}
	}

	status, ok := mdns.RcodeToString[result.Rcode]
	if !ok {
		status = fmt.Sprintf("RCODE%d", result.Rcode)
	}

	return &LookupResult{
		Name:          name,
		Type:          mdns.TypeToString[qtype],
		Server:        c.address,
		Protocol:      protocol,
		Status:        status,
		DurationMS:    float64(time.Since(start)) / float64(time.Millisecond),
		Authoritative: result.Authoritative,
		Answers:       convertRecords(result.Answer),
		Authority:     convertRecords(result.Ns),
		Additional:    convertRecords(result.Extra),
	}, nil
}

func convertRecords(records []mdns.RR) []Record {
	result := make([]Record, 0, len(records))

	for _, rr := range records {
		header := rr.Header()

		if header.Rrtype == mdns.TypeOPT {
			continue
		}

		recordType, ok := mdns.TypeToString[header.Rrtype]
		if !ok {
			recordType = fmt.Sprintf("TYPE%d", header.Rrtype)
		}

		value := strings.TrimPrefix(rr.String(), header.String())
		value = strings.TrimSpace(value)

		result = append(result, Record{
			Name:  header.Name,
			Type:  recordType,
			Class: mdns.ClassToString[header.Class],
			TTL:   header.Ttl,
			Value: value,
		})
	}

	return result
}
