// Package httpapi wires the HTTP surface: routing, CORS, docs, error shapes
// and the per-endpoint handlers, preserving the previous FastAPI contract.
package httpapi

import (
	"strings"

	"github.com/danielgtaylor/huma/v2"
)

// installHumaErrorModel replaces the default RFC9457 problem+json error model
// with FastAPI-compatible {"detail": ...} responses. Validation failures are
// rendered as a detail array with FastAPI-style loc/msg/type entries.
func installHumaErrorModel() {
	huma.NewError = func(status int, msg string, errs ...error) huma.StatusError {
		if len(errs) == 0 {
			return apiErr(status, msg)
		}
		items := make([]validationItem, 0, len(errs))
		for _, e := range errs {
			if e == nil {
				continue
			}
			if d, ok := e.(huma.ErrorDetailer); ok {
				detail := d.ErrorDetail()
				items = append(items, validationItem{
					Loc:  splitLocation(detail.Location),
					Msg:  detail.Message,
					Type: "value_error",
				})
				continue
			}
			items = append(items, validationItem{Msg: e.Error(), Type: "value_error"})
		}
		return validationErr(items)
	}
}

// splitLocation converts a dotted huma location ("body.items[3].tags") into a
// FastAPI loc array (["body", "items[3]", "tags"]).
func splitLocation(location string) []string {
	if location == "" {
		return []string{}
	}
	return strings.Split(location, ".")
}

// joinLoc renders a FastAPI loc path.
func joinLoc(loc []string) string {
	return strings.Join(loc, ".")
}

// detailError renders HTTP errors as {"detail": ...}, matching FastAPI. For
// validation failures detail is an array of FastAPI-style {loc, msg, type}.
// Huma serializes errors from exported fields, hence the exported names.
type detailError struct {
	Status int `json:"-"`
	Detail any `json:"detail,omitempty"`
}

// Error implements the error interface.
func (e *detailError) Error() string {
	switch d := e.Detail.(type) {
	case string:
		return d
	case []validationItem:
		parts := make([]string, len(d))
		for i, item := range d {
			parts[i] = joinLoc(item.Loc) + ": " + item.Msg
		}
		return strings.Join(parts, "; ")
	default:
		return "internal error"
	}
}

// GetStatus implements huma.StatusError.
func (e *detailError) GetStatus() int { return e.Status }

// validationItem mirrors one entry of a FastAPI validation error detail.
type validationItem struct {
	Loc  []string `json:"loc"`
	Msg  string   `json:"msg"`
	Type string   `json:"type"`
}

// apiErr builds a detail error with the given status and message.
func apiErr(status int, detail string) *detailError {
	return &detailError{Status: status, Detail: detail}
}

// validationErr builds a 422 detail error from request validation failures.
func validationErr(items []validationItem) *detailError {
	return &detailError{Status: 422, Detail: items}
}
