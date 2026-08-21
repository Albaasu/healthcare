package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

var store *Store

func errJSON(msg string) gin.H {
	return gin.H{"error": msg}
}

func withCORS(c *gin.Context) {
	origin := c.Request.Header.Get("Origin")
	if strings.HasPrefix(origin, "http://localhost:") || strings.HasPrefix(origin, "http://127.0.0.1:") {
		c.Header("Access-Control-Allow-Origin", origin)
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
	}
	if c.Request.Method == http.MethodOptions {
		c.AbortWithStatus(http.StatusNoContent)
		return
	}
	c.Next()
}

func userIDFrom(c *gin.Context) string {
	return c.MustGet("userID").(string)
}

func handleState(c *gin.Context) {
	state, err := store.Snapshot(c.Request.Context(), userIDFrom(c))
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to load state"))
		return
	}
	c.JSON(http.StatusOK, state)
}

func handleAddMeal(c *gin.Context) {
	var m MealEntry
	if err := c.ShouldBindJSON(&m); err != nil {
		c.JSON(http.StatusBadRequest, errJSON("invalid body"))
		return
	}
	if m.Calories <= 0 {
		c.JSON(http.StatusBadRequest, errJSON("calories must be positive"))
		return
	}
	m, err := store.AddMeal(c.Request.Context(), userIDFrom(c), m)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to add meal"))
		return
	}
	c.JSON(http.StatusCreated, m)
}

func handleDeleteMeal(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, errJSON("invalid id"))
		return
	}
	ok, err := store.DeleteMeal(c.Request.Context(), userIDFrom(c), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to delete meal"))
		return
	}
	if !ok {
		c.JSON(http.StatusNotFound, errJSON("not found"))
		return
	}
	c.Status(http.StatusNoContent)
}

func handleAddWeight(c *gin.Context) {
	var e WeightEntry
	if err := c.ShouldBindJSON(&e); err != nil {
		c.JSON(http.StatusBadRequest, errJSON("invalid body"))
		return
	}
	if e.Value <= 0 {
		c.JSON(http.StatusBadRequest, errJSON("value must be positive"))
		return
	}
	e, err := store.AddWeight(c.Request.Context(), userIDFrom(c), e)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to add weight"))
		return
	}
	c.JSON(http.StatusCreated, e)
}

func handleDeleteWeight(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, errJSON("invalid id"))
		return
	}
	ok, err := store.DeleteWeight(c.Request.Context(), userIDFrom(c), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to delete weight"))
		return
	}
	if !ok {
		c.JSON(http.StatusNotFound, errJSON("not found"))
		return
	}
	c.Status(http.StatusNoContent)
}

func handleUpdateProfile(c *gin.Context) {
	var p Profile
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, errJSON("invalid body"))
		return
	}
	p, err := store.UpdateProfile(c.Request.Context(), userIDFrom(c), p)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to update profile"))
		return
	}
	c.JSON(http.StatusOK, p)
}

func handleUpdateGoals(c *gin.Context) {
	var g Goals
	if err := c.ShouldBindJSON(&g); err != nil {
		c.JSON(http.StatusBadRequest, errJSON("invalid body"))
		return
	}
	g, err := store.UpdateGoals(c.Request.Context(), userIDFrom(c), g)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errJSON("failed to update goals"))
		return
	}
	c.JSON(http.StatusOK, g)
}

func handleDishes(c *gin.Context) {
	q := strings.TrimSpace(c.Query("q"))
	out := []Dish{}
	if q != "" {
		for _, d := range dishDB {
			if strings.Contains(d.Name, q) {
				out = append(out, d)
				if len(out) >= 5 {
					break
				}
			}
		}
	}
	c.JSON(http.StatusOK, out)
}

func handlePhotoEstimate(c *gin.Context) {
	c.JSON(http.StatusOK, EstimateFromPhoto())
}

func main() {
	ctx := context.Background()

	pool := newPool(ctx)
	defer pool.Close()
	if err := migrate(ctx, pool); err != nil {
		log.Fatalf("migration failed: %v", err)
	}
	store = NewStore(pool)
	initJWTVerifier(ctx)

	r := gin.Default()
	r.Use(withCORS)

	api := r.Group("/api")
	api.Use(requireAuth)
	api.GET("/state", handleState)
	api.POST("/meals", handleAddMeal)
	api.DELETE("/meals/:id", handleDeleteMeal)
	api.POST("/weights", handleAddWeight)
	api.DELETE("/weights/:id", handleDeleteWeight)
	api.PUT("/profile", handleUpdateProfile)
	api.PUT("/goals", handleUpdateGoals)
	api.GET("/dishes", handleDishes)
	api.POST("/meals/photo-estimate", handlePhotoEstimate)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("api listening on :%s", port)
	log.Fatal(r.Run(":" + port))
}
