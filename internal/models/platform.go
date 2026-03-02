package models

type Platform struct {
	ID     int    `json:"id_plataforma"`
	Nombre string `json:"nombre_red"`
}

const (
	PlatformTikTok    = "TikTok"
	PlatformInstagram = "Instagram"
	PlatformThreads   = "Threads"
	PlatformYouTube   = "YouTube"
	PlatformRedNote   = "RedNote"
	PlatformX         = "X"
	PlatformFacebook  = "Facebook"
	PlatformLinkedIn  = "LinkedIn"
)
