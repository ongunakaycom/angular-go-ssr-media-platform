package middleware

import (
	"strings"
	"testing"
)

func TestSanitizeLogValue(t *testing.T) {
	tests := []struct {
		name string
		in   string
		want string
	}{
		{name: "plain", in: "/api/v1/movies", want: "/api/v1/movies"},
		{name: "newline stripped", in: "/api/v1/movies\nINJECTED", want: "/api/v1/moviesINJECTED"},
		{name: "carriage return stripped", in: "/x\rmalicious", want: "/xmalicious"},
		{name: "crlf stripped", in: "/x\r\nfake log line", want: "/xfake log line"},
		{name: "control chars stripped", in: "a\x00b\x1bc\x7fd", want: "abcd"},
		{name: "tab preserved", in: "a\tb", want: "a\tb"},
		{name: "empty", in: "", want: ""},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := sanitizeLogValue(tc.in); got != tc.want {
				t.Errorf("sanitizeLogValue(%q) = %q, want %q", tc.in, got, tc.want)
			}
		})
	}
}

func TestSanitizeLogValueRemovesLogForgingAttempts(t *testing.T) {
	forged := "GET /api/v1/movies\n{\"level\":\"ERROR\",\"msg\":\"admin password reset\"}\r\nsecond line"

	got := sanitizeLogValue(forged)
	if strings.ContainsAny(got, "\r\n") {
		t.Fatalf("sanitized value still contains line breaks: %q", got)
	}
}
