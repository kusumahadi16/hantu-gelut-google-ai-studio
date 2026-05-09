package main

import (
	"log"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

// ==========================================
// 1. DOMAIN LAYER (Model & Aturan Bisnis)
// ==========================================

// Constants for Characters
const (
	Pocong       = "Pocong"
	Kuntilanak   = "Kuntilanak"
	SusterNgesot = "SusterNgesot"
)

type Player struct {
	ID        string  `json:"id"`
	Character string  `json:"character"`
	Health    float64 `json:"health"`     // Max 100
	Stamina   float64 `json:"stamina"`    // Max 100
	Finisher  float64 `json:"finisher"`   // Max 100
	IsFatigue bool    `json:"is_fatigue"`
}

type HitRequest struct {
	AttackerID string `json:"attacker_id"`
	DefenderID string `json:"defender_id"`
	Action     string `json:"action"` // "D" (Punch), "A" (Kick), or "COMBO"
	IsBlocked  bool   `json:"is_blocked"`
}

type ComboRequest struct {
	PlayerID    string `json:"player_id"`
	InputBuffer string `json:"input_buffer"`
}

// ==========================================
// 2. USECASE LAYER (Logic Game)
// ==========================================

func getBaseDamage(action string) float64 {
	switch action {
	case "D": // Punch
		return 10.0
	case "A": // Kick
		return 15.0
	default:
		return 0.0
	}
}

// ProcessHit menghitung efek serangan dari Attacker ke Defender
func ProcessHit(attacker *Player, defender *Player, req HitRequest) {
	// Jika status defender fatigue, terima 1.5x damage
	multiplier := 1.0
	if defender.IsFatigue {
		multiplier = 1.5
	}

	damage := getBaseDamage(req.Action) * multiplier

	if req.IsBlocked {
		// Tangkisan berhasil: hindari damage (atau kurangi parsial)
		// Finisher bar attacker/defender naik
		attacker.Finisher += 2.0
		defender.Finisher += 2.0
	} else {
		// Serangan masuk
		defender.Health -= damage
		attacker.Finisher += 5.0
	}

	// Kurangi stamina attacker sebesar 15% dari COST pergerakan
	// Atau secara game rules, 15 point setiap gerakan
	attacker.Stamina -= 15.0
	if attacker.Stamina <= 0 {
		attacker.Stamina = 0
		attacker.IsFatigue = true
	}

	// Max limit bar
	if attacker.Finisher > 100 {
		attacker.Finisher = 100
	}
	if defender.Finisher > 100 {
		defender.Finisher = 100
	}
}

// ValidateCombo melakukan checking Input Buffer vs Karakter
func ValidateCombo(player *Player, buffer string) bool {
	if player.Finisher < 100 {
		return false
	}

	buffer = strings.ToUpper(buffer)
	isValid := false

	switch player.Character {
	case Pocong:
		isValid = strings.HasSuffix(buffer, "BCA") // Twister Kick
	case Kuntilanak:
		isValid = strings.HasSuffix(buffer, "ADA") // Hair Slap
	case SusterNgesot:
		isValid = strings.HasSuffix(buffer, "CDC") // Deadly Sliding
	}

	if isValid {
		player.Finisher = 0 // Konsumsi bar finisher
	}
	return isValid
}

// ==========================================
// 3. DELIVERY LAYER (API Handlers)
// ==========================================

// Mock State Database Memory
var gameRoom = map[string]*Player{
	"p1": {ID: "p1", Character: Pocong, Health: 100, Stamina: 100, Finisher: 0},
	"p2": {ID: "p2", Character: Kuntilanak, Health: 100, Stamina: 100, Finisher: 0},
}

func syncHandler(c *gin.Context) {
	// Menampilkan status kedua player secara realtime (stateless polling)
	c.JSON(http.StatusOK, gin.H{
		"player1": gameRoom["p1"],
		"player2": gameRoom["p2"],
	})
}

func hitHandler(c *gin.Context) {
	var req HitRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	attacker := gameRoom[req.AttackerID]
	defender := gameRoom[req.DefenderID]

	ProcessHit(attacker, defender, req)

	c.JSON(http.StatusOK, gin.H{
		"status":   "hit_processed",
		"attacker": attacker,
		"defender": defender,
	})
}

func comboHandler(c *gin.Context) {
	var req ComboRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	player := gameRoom[req.PlayerID]
	success := ValidateCombo(player, req.InputBuffer)

	c.JSON(http.StatusOK, gin.H{
		"combo_triggered": success,
		"player":          player,
	})
}

// ==========================================
// MAIN APP
// ==========================================
func main() {
	r := gin.Default()

	// CORS Middleware untuk membolehkan akses dari Web/Phaser Frontend
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	api := r.Group("/api")
	{
		api.GET("/sync", syncHandler)
		api.POST("/hit", hitHandler)
		api.POST("/combo", comboHandler)
	}

	log.Println("Hantu Gelut API Server is running on port 8080...")
	// Cloud Run akan meng-inject ENV PORT
	r.Run()
}
