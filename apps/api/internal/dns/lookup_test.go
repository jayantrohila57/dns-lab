package dns

import (
	"errors"
	"testing"

	mdns "github.com/miekg/dns"
)

func TestNormalizeQuestion(t *testing.T) {
	tests := []struct {
		name       string
		recordType string
		wantName   string
		wantType   uint16
		invalid    bool
	}{
		{
			"app.infra.test", "A",
			"app.infra.test.", mdns.TypeA, false,
		},
		{
			"app.infra.test", "aaaa",
			"app.infra.test.", mdns.TypeAAAA, false,
		},
		{
			"127.0.0.1", "PTR",
			"1.0.0.127.in-addr.arpa.", mdns.TypePTR, false,
		},
		{
			"infra.test", "SOA",
			"infra.test.", mdns.TypeSOA, false,
		},
		{
			"", "A", "", 0, true,
		},
		{
			"invalid domain", "A", "", 0, true,
		},
		{
			"https://example.com", "A", "", 0, true,
		},
		{
			"infra.test", "INVALID", "", 0, true,
		},
		{
			"infra.test", "AXFR", "", 0, true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name+"/"+tt.recordType, func(t *testing.T) {
			name, qtype, err := normalizeQuestion(
				tt.name,
				tt.recordType,
			)

			if tt.invalid {
				if !errors.Is(err, ErrInvalidLookup) {
					t.Fatalf("expected invalid lookup, got %v", err)
				}
				return
			}

			if err != nil {
				t.Fatal(err)
			}

			if name != tt.wantName || qtype != tt.wantType {
				t.Errorf("unexpected question: %s %d", name, qtype)
			}
		})
	}
}

func TestConvertRecords(t *testing.T) {
	rr, err := mdns.NewRR(
		"app.infra.test. 60 IN A 127.0.0.1",
	)
	if err != nil {
		t.Fatal(err)
	}

	records := convertRecords([]mdns.RR{rr})

	if len(records) != 1 {
		t.Fatalf("expected one record")
	}

	expected := Record{
		Name:  "app.infra.test.",
		Type:  "A",
		Class: "IN",
		TTL:   60,
		Value: "127.0.0.1",
	}

	if records[0] != expected {
		t.Errorf("unexpected record: %+v", records[0])
	}
}
