package models

// PortalModuleKinds lists every capability a portal can expose. All of them are
// always enabled; the compact presentation hides the ones a portal has no
// backing configuration for.
var PortalModuleKinds = []string{"boards", "requests", "forms", "knowledge-base", "drafts", "approvals", "profile", "asset-reports"}

type CustomerExperienceBoard struct {
	ID                  string `json:"id"`
	Label               string `json:"label"`
	DisplayOrder        int    `json:"display_order"`
	PublicationRevision int    `json:"publication_revision"`
	PlacementRevision   int    `json:"placement_revision"`
}

type CustomerExperience struct {
	Presentation  string                    `json:"presentation"`
	Title         string                    `json:"title"`
	LogoURL       string                    `json:"logo_url"`
	Slug          string                    `json:"slug"`
	Modules       []string                  `json:"modules"`
	Navigation    []string                  `json:"navigation"`
	DefaultModule string                    `json:"default_module"`
	Boards        []CustomerExperienceBoard `json:"boards"`
	Authenticated bool                      `json:"authenticated"`
	IsInternal    bool                      `json:"is_internal"`
	IdentityKey   int                       `json:"identity_key"`
	Revision      string                    `json:"revision"`
}
