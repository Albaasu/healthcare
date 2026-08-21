package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/MicahParks/keyfunc/v3"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// jwtKeyfunc verifies Supabase Auth access tokens against the project's JWKS
// endpoint, so the Go API never needs to see or store a signing secret.
var jwtKeyfunc keyfunc.Keyfunc

func initJWTVerifier(ctx context.Context) {
	supabaseURL := os.Getenv("VITE_SUPABASE_URL")
	if supabaseURL == "" {
		log.Fatal("VITE_SUPABASE_URL is not set")
	}
	jwksURL := strings.TrimRight(supabaseURL, "/") + "/auth/v1/.well-known/jwks.json"

	k, err := keyfunc.NewDefaultCtx(ctx, []string{jwksURL})
	if err != nil {
		log.Fatalf("failed to set up JWKS from %s: %v", jwksURL, err)
	}
	jwtKeyfunc = k
}

func requireAuth(c *gin.Context) {
	tokenString, ok := strings.CutPrefix(c.GetHeader("Authorization"), "Bearer ")
	if !ok || tokenString == "" {
		c.AbortWithStatusJSON(http.StatusUnauthorized, errJSON("not authenticated"))
		return
	}

	var claims jwt.RegisteredClaims
	token, err := jwt.ParseWithClaims(tokenString, &claims, jwtKeyfunc.Keyfunc)
	if err != nil || !token.Valid || claims.Subject == "" {
		c.AbortWithStatusJSON(http.StatusUnauthorized, errJSON("not authenticated"))
		return
	}

	c.Set("userID", claims.Subject)
	c.Next()
}
