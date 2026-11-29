package dns

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"syscall"
	"time"

	mdns "github.com/miekg/dns"
)

var (
	ErrZoneNotFound       = errors.New("zone not found")
	ErrRecordNotFound     = errors.New("record not found")
	ErrInvalidRecord      = errors.New("invalid record")
	ErrZoneConflict       = errors.New("zone conflict")
	ErrZoneBusy           = errors.New("zone is busy")
	ErrRevision           = errors.New("zone revision changed")
	ErrZoneUnavailable    = errors.New("zone unavailable or not synchronized")
	ErrRolledBack         = errors.New("change failed; previous records restored and verified")
	ErrRecoveryUnverified = errors.New("change outcome requires manual inspection; inspect backup before further writes")
)

const maxZoneSize = 1 << 20

// Only files explicitly served by the existing Corefile are managed.
var managedZones = map[string]string{
	"infra.test.":           "infra.test.zone",
	"0.0.127.in-addr.arpa.": "127.0.0.zone",
}

type ZoneRecord struct {
	ID string `json:"id"`
	Record
	Editable bool `json:"editable"`
}

type ZoneSummary struct {
	Name        string `json:"name"`
	Serial      uint32 `json:"serial"`
	Revision    string `json:"revision"`
	RecordCount int    `json:"record_count"`
}

type ZoneView struct {
	ZoneSummary
	Records []ZoneRecord `json:"records"`
}

type RecordInput struct {
	Name  string `json:"name"`
	Type  string `json:"type"`
	TTL   uint32 `json:"ttl"`
	Value string `json:"value"`
}

type ZoneStore struct {
	dir    string
	lookup func(context.Context, string, string) (*LookupResult, error)
}

func NewZoneStore(dir string, client *Client) *ZoneStore {
	return &ZoneStore{dir: dir, lookup: client.Lookup}
}

func digest(b []byte) string {
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}

func recordID(rr mdns.RR) string { return digest([]byte(rr.String())) }

func editable(rr mdns.RR) bool {
	switch rr.Header().Rrtype {
	case mdns.TypeA, mdns.TypeAAAA, mdns.TypeCNAME, mdns.TypeMX, mdns.TypeTXT, mdns.TypePTR, mdns.TypeSRV, mdns.TypeCAA:
		return true
	}
	return false
}

func (s *ZoneStore) path(zone string) (string, string, error) {
	zone = strings.ToLower(mdns.Fqdn(strings.TrimSpace(zone)))
	file, ok := managedZones[zone]
	if !ok {
		return "", "", ErrZoneNotFound
	}
	return zone, filepath.Join(s.dir, file), nil
}

// Linux advisory lock. Keep the lock file in place; deleting it would allow
// two processes to lock different inodes. All API processes must cooperate.
func lockZone(path string) (func(), error) {
	f, err := os.OpenFile(path+".api.lock", os.O_CREATE|os.O_RDWR|syscall.O_NOFOLLOW, 0600)
	if err != nil {
		return nil, err
	}
	if err := syscall.Flock(int(f.Fd()), syscall.LOCK_EX|syscall.LOCK_NB); err != nil {
		f.Close()
		if errors.Is(err, syscall.EWOULDBLOCK) {
			return nil, ErrZoneBusy
		}
		return nil, err
	}
	return func() { f.Close() }, nil
}

func readZone(path string) ([]byte, os.FileMode, error) {
	f, err := os.OpenFile(path, os.O_RDONLY|syscall.O_NOFOLLOW|syscall.O_NONBLOCK, 0)
	if err != nil {
		return nil, 0, err
	}
	defer f.Close()
	info, err := f.Stat()
	if err != nil {
		return nil, 0, err
	}
	if !info.Mode().IsRegular() || info.Size() > maxZoneSize {
		return nil, 0, errors.New("not a supported zone file")
	}
	data, err := io.ReadAll(io.LimitReader(f, maxZoneSize+1))
	if err != nil {
		return nil, 0, err
	}
	if len(data) > maxZoneSize {
		return nil, 0, errors.New("zone file too large")
	}
	return data, info.Mode().Perm(), nil
}

func parseZone(zone string, data []byte) ([]mdns.RR, *mdns.SOA, error) {
	// The parser does not enable $INCLUDE. This lab also refuses $GENERATE
	// to avoid expanding unbounded generated data or flattening dynamic rules.
	for _, line := range strings.Split(string(data), "\n") {
		if strings.HasPrefix(strings.ToUpper(strings.TrimSpace(line)), "$GENERATE") {
			return nil, nil, errors.New("$GENERATE is unsupported")
		}
	}
	p := mdns.NewZoneParser(bytes.NewReader(data), zone, "zone")
	p.SetIncludeAllowed(false)
	var records []mdns.RR
	for rr, ok := p.Next(); ok; rr, ok = p.Next() {
		records = append(records, rr)
		if len(records) > 10000 {
			return nil, nil, errors.New("too many records")
		}
	}
	if err := p.Err(); err != nil {
		return nil, nil, err
	}
	soa, err := validateZone(zone, records)
	return records, soa, err
}

func validateZone(zone string, records []mdns.RR) (*mdns.SOA, error) {
	var soa *mdns.SOA
	apexNS := 0
	type rrKey struct {
		name string
		typ  uint16
	}
	ttls := map[rrKey]uint32{}
	sets := map[rrKey][]mdns.RR{}
	counts := map[string]int{}
	cnames := map[string]int{}
	for _, rr := range records {
		h := rr.Header()
		name := strings.ToLower(h.Name)
		if h.Class != mdns.ClassINET || !mdns.IsSubDomain(zone, name) {
			return nil, fmt.Errorf("%w: invalid owner or class", ErrInvalidRecord)
		}
		switch v := rr.(type) {
		case *mdns.SOA:
			if name != zone || soa != nil {
				return nil, fmt.Errorf("%w: exactly one apex SOA required", ErrZoneConflict)
			}
			soa = v
		case *mdns.NS:
			if name != zone {
				return nil, fmt.Errorf("%w: delegated zones are not supported", ErrZoneConflict)
			}
			apexNS++
		default:
			if !editable(rr) {
				return nil, fmt.Errorf("%w: unsupported existing record type", ErrZoneConflict)
			}
		}
		key := rrKey{name, h.Rrtype}
		if ttl, ok := ttls[key]; ok && ttl != h.Ttl {
			return nil, fmt.Errorf("%w: records in an RRset must share a TTL", ErrZoneConflict)
		}
		ttls[key] = h.Ttl
		for _, existing := range sets[key] {
			if mdns.IsDuplicate(existing, rr) {
				return nil, fmt.Errorf("%w: duplicate record", ErrZoneConflict)
			}
		}
		sets[key] = append(sets[key], rr)
		counts[name]++
		if h.Rrtype == mdns.TypeCNAME {
			cnames[name]++
		}
	}
	if soa == nil || apexNS == 0 {
		return nil, fmt.Errorf("%w: apex SOA and NS required", ErrZoneConflict)
	}
	for name, n := range cnames {
		if n != 1 || counts[name] != 1 {
			return nil, fmt.Errorf("%w: CNAME cannot coexist with other records", ErrZoneConflict)
		}
	}
	return soa, nil
}

func makeRecord(zone string, in RecordInput) (mdns.RR, error) {
	name := strings.ToLower(strings.TrimSpace(in.Name))
	typ := strings.ToUpper(strings.TrimSpace(in.Type))
	if name == "@" {
		name = zone
	} else if name != "" && !strings.HasSuffix(name, ".") {
		// Accept zone-relative labels and a full name without its final dot.
		if name == strings.TrimSuffix(zone, ".") || strings.HasSuffix(name, "."+strings.TrimSuffix(zone, ".")) {
			name += "."
		} else {
			name += "." + zone
		}
	}
	if name == "" || !validName.MatchString(name) || !mdns.IsSubDomain(zone, name) {
		return nil, fmt.Errorf("%w: owner must be inside zone", ErrInvalidRecord)
	}
	if _, ok := mdns.IsDomainName(name); !ok {
		return nil, fmt.Errorf("%w: invalid owner", ErrInvalidRecord)
	}
	if strings.Contains(name, "*") && !(strings.HasPrefix(name, "*.") && strings.Count(name, "*") == 1) {
		return nil, fmt.Errorf("%w: invalid wildcard", ErrInvalidRecord)
	}
	switch typ {
	case "A", "AAAA", "CNAME", "MX", "TXT", "PTR", "SRV", "CAA":
	default:
		return nil, fmt.Errorf("%w: unsupported or protected type", ErrInvalidRecord)
	}
	if in.TTL > 2147483647 || strings.TrimSpace(in.Value) == "" || strings.ContainsAny(in.Value, "\r\n\x00") {
		return nil, fmt.Errorf("%w: invalid TTL or value", ErrInvalidRecord)
	}
	rr, err := mdns.NewRR(fmt.Sprintf("%s %d IN %s %s", name, in.TTL, typ, in.Value))
	if err != nil || rr == nil {
		return nil, fmt.Errorf("%w: malformed RDATA", ErrInvalidRecord)
	}
	h := rr.Header()
	if h.Name != name || h.Ttl != in.TTL || h.Class != mdns.ClassINET || h.Rrtype != mdns.StringToType[typ] {
		return nil, ErrInvalidRecord
	}
	return rr, nil
}

func view(zone string, data []byte, records []mdns.RR, soa *mdns.SOA) ZoneView {
	result := ZoneView{ZoneSummary: ZoneSummary{Name: zone, Serial: soa.Serial, Revision: digest(data), RecordCount: len(records)}, Records: make([]ZoneRecord, 0, len(records))}
	converted := convertRecords(records)
	for i, rr := range records {
		result.Records = append(result.Records, ZoneRecord{ID: recordID(rr), Record: converted[i], Editable: editable(rr)})
	}
	return result
}

func (s *ZoneStore) Get(zone string) (ZoneView, error) {
	zone, path, err := s.path(zone)
	if err != nil {
		return ZoneView{}, err
	}
	release, err := lockZone(path)
	if err != nil {
		return ZoneView{}, err
	}
	defer release()
	data, _, err := readZone(path)
	if err != nil {
		return ZoneView{}, err
	}
	records, soa, err := parseZone(zone, data)
	if err != nil {
		return ZoneView{}, err
	}
	return view(zone, data, records, soa), nil
}

func (s *ZoneStore) List() ([]ZoneSummary, error) {
	names := make([]string, 0, len(managedZones))
	for name := range managedZones {
		names = append(names, name)
	}
	sort.Strings(names)
	result := make([]ZoneSummary, 0, len(names))
	for _, name := range names {
		z, err := s.Get(name)
		if err != nil {
			return nil, err
		}
		result = append(result, z.ZoneSummary)
	}
	return result, nil
}

func encodeZone(records []mdns.RR) []byte {
	var b strings.Builder
	for _, rr := range records {
		b.WriteString(rr.String())
		b.WriteByte('\n')
	}
	return []byte(b.String())
}

// Returns whether rename completed, even if directory synchronization failed.
func atomicReplace(path string, data []byte, mode os.FileMode) (bool, error) {
	dir := filepath.Dir(path)
	f, err := os.CreateTemp(dir, ".zone-write-*")
	if err != nil {
		return false, err
	}
	defer os.Remove(f.Name())
	defer f.Close()
	if err = f.Chmod(mode); err != nil {
		return false, err
	}
	if _, err = f.Write(data); err != nil {
		return false, err
	}
	if err = f.Sync(); err != nil {
		return false, err
	}
	if err = f.Close(); err != nil {
		return false, err
	}
	if err = os.Rename(f.Name(), path); err != nil {
		return false, err
	}
	return true, syncDir(dir)
}

func syncDir(path string) error {
	f, err := os.Open(path)
	if err != nil {
		return err
	}
	defer f.Close()
	return f.Sync()
}

func backupZone(path string, data []byte) (string, error) {
	dir := filepath.Join(filepath.Dir(path), ".api-backups")
	if err := os.Mkdir(dir, 0700); err != nil && !errors.Is(err, os.ErrExist) {
		return "", err
	}
	info, err := os.Lstat(dir)
	if err != nil {
		return "", err
	}
	if !info.IsDir() || info.Mode().Perm()&0077 != 0 {
		return "", errors.New("backup directory must be private")
	}
	if err = syncDir(filepath.Dir(path)); err != nil {
		return "", err
	}
	f, err := os.CreateTemp(dir, filepath.Base(path)+"-*.bak")
	if err != nil {
		return "", err
	}
	defer f.Close()
	if _, err = f.Write(data); err != nil {
		return "", err
	}
	if err = f.Sync(); err != nil {
		return "", err
	}
	if err = f.Close(); err != nil {
		return "", err
	}
	if err = syncDir(dir); err != nil {
		return "", err
	}
	return f.Name(), nil
}

// A durable pending marker blocks further writes after a crash or failed recovery.
// It is deliberately not removed until the live serial is verified.
func beginChange(path, backup string) error {
	f, err := os.OpenFile(path+".api.pending", os.O_WRONLY|os.O_CREATE|os.O_EXCL|syscall.O_NOFOLLOW, 0600)
	if err != nil {
		return err
	}
	defer f.Close()
	if _, err = f.WriteString(backup + "\n"); err != nil {
		return err
	}
	if err = f.Sync(); err != nil {
		return err
	}
	if err = f.Close(); err != nil {
		return err
	}
	return syncDir(filepath.Dir(path))
}

func endChange(path string) error {
	if err := os.Remove(path + ".api.pending"); err != nil {
		return err
	}
	return syncDir(filepath.Dir(path))
}

func (s *ZoneStore) checkSerial(ctx context.Context, zone string, serial uint32) bool {
	result, err := s.lookup(ctx, zone, "SOA")
	if err != nil || result == nil || !result.Authoritative || result.Status != "NOERROR" {
		return false
	}
	for _, rr := range result.Answers {
		if rr.Type != "SOA" || !strings.EqualFold(rr.Name, zone) {
			continue
		}
		fields := strings.Fields(rr.Value)
		if len(fields) != 7 {
			continue
		}
		n, err := strconv.ParseUint(fields[2], 10, 32)
		if err == nil && uint32(n) == serial {
			return true
		}
	}
	return false
}

func (s *ZoneStore) waitSerial(ctx context.Context, zone string, serial uint32) error {
	ctx, cancel := context.WithTimeout(ctx, 12*time.Second)
	defer cancel()
	for {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if s.checkSerial(ctx, zone, serial) {
			return nil
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(350 * time.Millisecond):
		}
	}
}

// Change applies exactly one mutation. Revision is the SHA-256 of the file
// read by the caller; stale requests fail rather than overwrite newer data.
func (s *ZoneStore) Change(ctx context.Context, zone, revision, operation, id string, in RecordInput) (ZoneView, error) {
	zone, path, err := s.path(zone)
	if err != nil {
		return ZoneView{}, err
	}
	release, err := lockZone(path)
	if err != nil {
		return ZoneView{}, err
	}
	defer release()
	if _, err := os.Lstat(path + ".api.pending"); err == nil {
		return ZoneView{}, ErrRecoveryUnverified
	} else if !errors.Is(err, os.ErrNotExist) {
		return ZoneView{}, err
	}
	data, mode, err := readZone(path)
	if err != nil {
		return ZoneView{}, err
	}
	if revision != digest(data) {
		return ZoneView{}, ErrRevision
	}
	original, oldSOA, err := parseZone(zone, data)
	if err != nil {
		return ZoneView{}, err
	}
	oldSerial := oldSOA.Serial
	records := make([]mdns.RR, len(original))
	for i, rr := range original {
		records[i] = mdns.Copy(rr)
	}
	var next mdns.RR
	if operation == "create" || operation == "update" {
		next, err = makeRecord(zone, in)
		if err != nil {
			return ZoneView{}, err
		}
	}
	switch operation {
	case "create":
		records = append(records, next)
	case "update", "delete":
		index := -1
		for i, rr := range records {
			if recordID(rr) == id {
				index = i
				break
			}
		}
		if index < 0 {
			return ZoneView{}, ErrRecordNotFound
		}
		if !editable(records[index]) {
			return ZoneView{}, fmt.Errorf("%w: protected record", ErrZoneConflict)
		}
		if operation == "update" {
			records[index] = next
		} else {
			records = append(records[:index], records[index+1:]...)
		}
	default:
		return ZoneView{}, ErrInvalidRecord
	}
	soa, err := validateZone(zone, records)
	if err != nil {
		return ZoneView{}, err
	}
	soa.Serial = oldSerial + 1 // uint32 wrap is intentional (DNS serial arithmetic).
	candidate := encodeZone(records)
	if len(candidate) > maxZoneSize {
		return ZoneView{}, ErrInvalidRecord
	}
	// Reparse exactly the bytes we will publish.
	records, soa, err = parseZone(zone, candidate)
	if err != nil {
		return ZoneView{}, err
	}
	if !s.checkSerial(ctx, zone, oldSerial) {
		return ZoneView{}, ErrZoneUnavailable
	}
	if ctx.Err() != nil {
		return ZoneView{}, ctx.Err()
	}
	backup, err := backupZone(path, data)
	if err != nil {
		return ZoneView{}, err
	}
	// Detect external edits made since reading, though non-cooperating writers
	// can still race after this check. Keep the API as the sole writer.
	current, _, err := readZone(path)
	if err != nil {
		return ZoneView{}, err
	}
	if !bytes.Equal(data, current) {
		return ZoneView{}, ErrRevision
	}
	if err := beginChange(path, backup); err != nil {
		return ZoneView{}, fmt.Errorf("%w: cannot initialize marker: %v", ErrRecoveryUnverified, err)
	}
	committed, writeErr := atomicReplace(path, candidate, mode)
	if !committed {
		if err := endChange(path); err != nil {
			return ZoneView{}, fmt.Errorf("%w: marker cleanup: %v", ErrRecoveryUnverified, err)
		}
		return ZoneView{}, writeErr
	}
	if writeErr == nil {
		writeErr = s.waitSerial(ctx, zone, soa.Serial)
	}
	if writeErr == nil {
		if err := endChange(path); err != nil {
			return ZoneView{}, fmt.Errorf("%w: marker cleanup: %v", ErrRecoveryUnverified, err)
		}
		return view(zone, candidate, records, soa), nil
	}
	// The new serial might already be loaded. Restore old records with a
	// still newer serial, and verify even if the HTTP caller disconnected.
	oldSOA.Serial = soa.Serial + 1
	rollback := encodeZone(original)
	current, _, err = readZone(path)
	if err != nil || !bytes.Equal(candidate, current) {
		return ZoneView{}, fmt.Errorf("%w: external edit or read failure; backup=%s; cause=%v", ErrRecoveryUnverified, backup, writeErr)
	}
	_, err = atomicReplace(path, rollback, mode)
	if err == nil {
		err = s.waitSerial(context.Background(), zone, oldSOA.Serial)
	}
	if err != nil {
		return ZoneView{}, fmt.Errorf("%w: backup=%s; cause=%v; recovery=%v", ErrRecoveryUnverified, backup, writeErr, err)
	}
	if err := endChange(path); err != nil {
		return ZoneView{}, fmt.Errorf("%w: marker cleanup: %v", ErrRecoveryUnverified, err)
	}
	return ZoneView{}, fmt.Errorf("%w: backup=%s; cause=%v", ErrRolledBack, backup, writeErr)
}
