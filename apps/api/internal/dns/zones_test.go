package dns

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"testing"
)

const fixture = `$ORIGIN infra.test.
$TTL 60
@ IN SOA ns1.infra.test. admin.infra.test. ( 5 3600 600 86400 60 )
@ IN NS ns1.infra.test.
ns1 IN A 127.0.0.1
@ IN A 127.0.0.1
app IN A 127.0.0.1
www IN CNAME app.infra.test.
* IN A 127.0.0.1
; comment should be retained in backup
`

func newFixture(t *testing.T) (*ZoneStore, string) {
	t.Helper()
	dir := t.TempDir()
	path := filepath.Join(dir, "infra.test.zone")
	if err := os.WriteFile(path, []byte(fixture), 0644); err != nil {
		t.Fatal(err)
	}
	s := &ZoneStore{dir: dir}
	// Simulates a CoreDNS server that immediately serves the on-disk serial.
	s.lookup = func(ctx context.Context, name, typ string) (*LookupResult, error) {
		data, _, err := readZone(path)
		if err != nil {
			return nil, err
		}
		_, soa, err := parseZone(name, data)
		if err != nil {
			return nil, err
		}
		return &LookupResult{Status: "NOERROR", Authoritative: true, Answers: []Record{{Name: name, Type: "SOA", Value: fmt.Sprintf("ns1.infra.test. admin.infra.test. %d 3600 600 86400 60", soa.Serial)}}}, nil
	}
	return s, path
}

func getFixture(t *testing.T, s *ZoneStore) ZoneView {
	t.Helper()
	z, err := s.Get("infra.test")
	if err != nil {
		t.Fatal(err)
	}
	return z
}
func findRecord(t *testing.T, z ZoneView, name, typ string) ZoneRecord {
	t.Helper()
	for _, r := range z.Records {
		if r.Name == name && r.Type == typ {
			return r
		}
	}
	t.Fatalf("missing %s %s", name, typ)
	return ZoneRecord{}
}
func TestZoneCRUD(t *testing.T) {
	s, path := newFixture(t)
	z := getFixture(t, s)
	if z.Serial != 5 || z.RecordCount != 7 {
		t.Fatalf("unexpected initial zone: %+v", z)
	}
	input := RecordInput{Name: "test-api", Type: "A", TTL: 60, Value: "127.0.0.42"}
	created, err := s.Change(context.Background(), "infra.test", z.Revision, "create", "", input)
	if err != nil {
		t.Fatal(err)
	}
	if created.Serial != 6 || created.RecordCount != 8 {
		t.Fatalf("unexpected create: %+v", created)
	}
	r := findRecord(t, created, "test-api.infra.test.", "A")
	if r.Value != input.Value {
		t.Fatal(r)
	}
	if _, err = s.Change(context.Background(), "infra.test", z.Revision, "create", "", input); !errors.Is(err, ErrRevision) {
		t.Fatalf("expected stale revision, got %v", err)
	}
	input.Value = "127.0.0.43"
	updated, err := s.Change(context.Background(), "infra.test", created.Revision, "update", r.ID, input)
	if err != nil {
		t.Fatal(err)
	}
	r2 := findRecord(t, updated, "test-api.infra.test.", "A")
	if updated.Serial != 7 || r2.Value != input.Value || r2.ID == r.ID {
		t.Fatal(updated)
	}
	deleted, err := s.Change(context.Background(), "infra.test", updated.Revision, "delete", r2.ID, RecordInput{})
	if err != nil {
		t.Fatal(err)
	}
	if deleted.Serial != 8 || deleted.RecordCount != 7 {
		t.Fatal(deleted)
	}
	backups, err := filepath.Glob(filepath.Join(filepath.Dir(path), ".api-backups", "*.bak"))
	if err != nil || len(backups) != 3 {
		t.Fatalf("backups: %v %v", backups, err)
	}
	found := false
	for _, file := range backups {
		b, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		if bytes.Equal(b, []byte(fixture)) {
			found = true
		}
	}
	if !found {
		t.Fatal("original bytes missing from backup")
	}
}

func TestZoneRejectsInvalidChanges(t *testing.T) {
	s, path := newFixture(t)
	z := getFixture(t, s)
	soa := findRecord(t, z, "infra.test.", "SOA")
	for _, tt := range []struct {
		name, op, id string
		in           RecordInput
		want         error
	}{
		{"duplicate", "create", "", RecordInput{"app", "A", 60, "127.0.0.1"}, ErrZoneConflict},
		{"cname conflict", "create", "", RecordInput{"www", "A", 60, "127.0.0.2"}, ErrZoneConflict},
		{"mixed ttl", "create", "", RecordInput{"app", "A", 120, "127.0.0.2"}, ErrZoneConflict},
		{"bad IP", "create", "", RecordInput{"test", "A", 60, "999.0.0.1"}, ErrInvalidRecord},
		{"out of zone", "create", "", RecordInput{"outside.example.", "A", 60, "127.0.0.1"}, ErrInvalidRecord},
		{"protect soa", "delete", soa.ID, RecordInput{}, ErrZoneConflict},
		{"missing id", "delete", "missing", RecordInput{}, ErrRecordNotFound},
	} {
		t.Run(tt.name, func(t *testing.T) {
			_, err := s.Change(context.Background(), "infra.test", z.Revision, tt.op, tt.id, tt.in)
			if !errors.Is(err, tt.want) {
				t.Fatalf("got %v; want %v", err, tt.want)
			}
		})
	}
	data, err := os.ReadFile(path)
	if err != nil || !bytes.Equal(data, []byte(fixture)) {
		t.Fatal("rejected changes modified zone")
	}
}

func TestZoneRollback(t *testing.T) {
	s, path := newFixture(t)
	z := getFixture(t, s)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	lookup := s.lookup
	s.lookup = func(c context.Context, name, typ string) (*LookupResult, error) {
		data, _, err := readZone(path)
		if err != nil {
			return nil, err
		}
		_, soa, err := parseZone(name, data)
		if err != nil {
			return nil, err
		}
		// Fail confirmation of serial 6, but allow recovery serial 7 to load.
		if soa.Serial == 6 {
			cancel()
			return nil, errors.New("simulated reload failure")
		}
		return lookup(c, name, typ)
	}
	_, err := s.Change(ctx, "infra.test", z.Revision, "create", "", RecordInput{"test-api", "A", 60, "127.0.0.42"})
	if !errors.Is(err, ErrRolledBack) {
		t.Fatalf("expected rollback, got %v", err)
	}
	recovered := getFixture(t, s)
	if recovered.Serial != 7 || recovered.RecordCount != z.RecordCount {
		t.Fatalf("unexpected recovery: %+v", recovered)
	}
	for _, r := range recovered.Records {
		if r.Name == "test-api.infra.test." {
			t.Fatal("failed record still present")
		}
	}
}

func TestZoneUnavailableAndLock(t *testing.T) {
	s, path := newFixture(t)
	z := getFixture(t, s)
	release, err := lockZone(path)
	if err != nil {
		t.Fatal(err)
	}
	_, err = s.Get("infra.test")
	release()
	if !errors.Is(err, ErrZoneBusy) {
		t.Fatalf("expected lock conflict, got %v", err)
	}
	s.lookup = func(context.Context, string, string) (*LookupResult, error) { return nil, errors.New("offline") }
	_, err = s.Change(context.Background(), "infra.test", z.Revision, "create", "", RecordInput{"test-api", "A", 60, "127.0.0.42"})
	if !errors.Is(err, ErrZoneUnavailable) {
		t.Fatalf("expected unavailable, got %v", err)
	}
	data, err := os.ReadFile(path)
	if err != nil || !bytes.Equal(data, []byte(fixture)) {
		t.Fatal("offline mutation modified zone")
	}
}
