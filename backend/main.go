package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gorilla/mux"
	"github.com/rs/cors"
	_ "github.com/lib/pq"
)

type App struct {
	DB *sql.DB
}

type Category struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type Product struct {
	ID          int     `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	ImageURL    string  `json:"imageUrl"`
	CategoryID  int     `json:"categoryId"`
	Category    string  `json:"category,omitempty"`
	StockOnHand int     `json:"stockOnHand"`
}

type Transaction struct {
	ID            int     `json:"id"`
	TransactionNo string  `json:"transactionNo"`
	Subtotal      float64 `json:"subtotal"`
	Tax           float64 `json:"tax"`
	Total         float64 `json:"total"`
	PaymentMethod string  `json:"paymentMethod"`
	Items         string  `json:"items"` // JSON string of cart items
	CustomerName  *string `json:"customerName,omitempty"` // Nullable customer name
	CreatedAt     string  `json:"createdAt"`
}

type CartItem struct {
	ProductID int     `json:"productId"`
	Name      string  `json:"name"`
	Price     float64 `json:"price"`
	Quantity  int     `json:"quantity"`
	ImageURL  string  `json:"imageUrl"`
	Subtotal  float64 `json:"subtotal"`
}

type Cart struct {
	Items   []CartItem `json:"items"`
	Subtotal float64   `json:"subtotal"`
	Tax      float64   `json:"tax"`
	Total    float64   `json:"total"`
}

type Operator struct {
	ID       int    `json:"id"`
	Username string `json:"username"`
	Password string `json:"-"`
}

func getDBConnectionString() string {
	// Get database connection parameters from environment variables
	user := getEnv("DB_USER", "postgres")
	password := getEnv("DB_PASSWORD", "postgres")
	dbname := getEnv("DB_NAME", "modernpos")
	host := getEnv("DB_HOST", "localhost")
	port := getEnv("DB_PORT", "5432")
	sslmode := getEnv("DB_SSLMODE", "disable")

	return fmt.Sprintf("user=%s password=%s dbname=%s sslmode=%s host=%s port=%s",
		user, password, dbname, sslmode, host, port)
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func main() {
	// Database connection
	connStr := getDBConnectionString()
	log.Printf("Connecting to database: host=%s, dbname=%s, user=%s", 
		getEnv("DB_HOST", "localhost"), 
		getEnv("DB_NAME", "modernpos"), 
		getEnv("DB_USER", "postgres"))
	
	db, err := sql.Open("postgres", connStr)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	defer db.Close()

	// Test connection
	if err = db.Ping(); err != nil {
		log.Fatal("Failed to ping database. Please check your database credentials. Error:", err)
	}
	
	log.Println("Successfully connected to database")

	// Initialize database schema
	if err = initDB(db); err != nil {
		log.Fatal("Failed to initialize database:", err)
	}

	app := &App{DB: db}

	// Setup router
	r := mux.NewRouter()

	// Health check endpoint
	r.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"status": "ok", "service": "modernpos-api"})
	}).Methods("GET")

	// API routes
	api := r.PathPrefix("/api").Subrouter()
	api.HandleFunc("/categories", app.getCategories).Methods("GET")
	api.HandleFunc("/products", app.getProducts).Methods("GET")
	api.HandleFunc("/products/category/{categoryId}", app.getProductsByCategory).Methods("GET")
	api.HandleFunc("/products/search", app.searchProducts).Methods("GET")
	api.HandleFunc("/transactions", app.createTransaction).Methods("POST")
	api.HandleFunc("/transactions", app.getTransactions).Methods("GET")
	api.HandleFunc("/login", app.login).Methods("POST")

	// CORS middleware
	// Get allowed origins from environment or use defaults
	allowedOrigins := []string{"http://localhost:3000", "http://localhost:5173"}
	if envOrigins := os.Getenv("ALLOWED_ORIGINS"); envOrigins != "" {
		// Allow multiple origins separated by comma
		allowedOrigins = append(allowedOrigins, strings.Split(envOrigins, ",")...)
	}
	
	c := cors.New(cors.Options{
		AllowedOrigins: allowedOrigins,
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"*"},
	})

	handler := c.Handler(r)

	fmt.Println("Server starting on :8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}

func initDB(db *sql.DB) error {
	queries := []string{
		`CREATE TABLE IF NOT EXISTS operators (
			id SERIAL PRIMARY KEY,
			username VARCHAR(100) NOT NULL UNIQUE,
			password VARCHAR(200) NOT NULL
		)`,
		`CREATE TABLE IF NOT EXISTS categories (
			id SERIAL PRIMARY KEY,
			name VARCHAR(100) NOT NULL UNIQUE
		)`,
		`CREATE TABLE IF NOT EXISTS products (
			id SERIAL PRIMARY KEY,
			name VARCHAR(200) NOT NULL,
			description TEXT,
			price DECIMAL(10, 2) NOT NULL,
			image_url VARCHAR(500),
			category_id INTEGER REFERENCES categories(id),
			stock_on_hand INTEGER DEFAULT 0,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS transactions (
			id SERIAL PRIMARY KEY,
			transaction_no VARCHAR(50) NOT NULL UNIQUE,
			subtotal DECIMAL(10, 2) NOT NULL,
			tax DECIMAL(10, 2) NOT NULL,
			total DECIMAL(10, 2) NOT NULL,
			payment_method VARCHAR(50) NOT NULL,
			items TEXT NOT NULL,
			customer_name VARCHAR(200),
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		)`,
		// Add customer_name column if it doesn't exist (for existing databases)
		`DO $$ 
		BEGIN
			IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
				WHERE table_name='transactions' AND column_name='customer_name') THEN
				ALTER TABLE transactions ADD COLUMN customer_name VARCHAR(200);
			END IF;
		END $$;`,
		// Add stock_on_hand column if it doesn't exist (for existing databases)
		`DO $$ 
		BEGIN
			IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
				WHERE table_name='products' AND column_name='stock_on_hand') THEN
				ALTER TABLE products ADD COLUMN stock_on_hand INTEGER DEFAULT 0;
			END IF;
		END $$;`,
	}

	for _, query := range queries {
		if _, err := db.Exec(query); err != nil {
			return err
		}
	}

	// Insert sample data if tables are empty
	var count int
	db.QueryRow("SELECT COUNT(*) FROM categories").Scan(&count)
	if count == 0 {
		sampleCategories := []string{"Electronics", "Clothing", "Food & Beverages", "Home & Garden", "Sports"}
		for _, cat := range sampleCategories {
			db.Exec("INSERT INTO categories (name) VALUES ($1)", cat)
		}
	}

	// Insert default operator if not present
	var operatorCount int
	db.QueryRow("SELECT COUNT(*) FROM operators WHERE username = 'admin'").Scan(&operatorCount)
	if operatorCount == 0 {
		db.Exec("INSERT INTO operators (username, password) VALUES ($1, $2)", "admin", "admin")
	}

	db.QueryRow("SELECT COUNT(*) FROM products").Scan(&count)
	if count == 0 {
		sampleProducts := []struct {
			name, description, imageURL string
			price                       float64
			categoryID                  int
		}{
			{"Laptop", "High-performance laptop", "https://via.placeholder.com/200?text=Laptop", 999.99, 1},
			{"T-Shirt", "Cotton t-shirt", "https://via.placeholder.com/200?text=T-Shirt", 29.99, 2},
			{"Coffee", "Premium coffee beans", "https://via.placeholder.com/200?text=Coffee", 12.99, 3},
			{"Desk Lamp", "LED desk lamp", "https://via.placeholder.com/200?text=Lamp", 49.99, 4},
			{"Basketball", "Official size basketball", "https://via.placeholder.com/200?text=Ball", 24.99, 5},
			{"Smartphone", "Latest smartphone model", "https://via.placeholder.com/200?text=Phone", 699.99, 1},
			{"Jeans", "Classic blue jeans", "https://via.placeholder.com/200?text=Jeans", 59.99, 2},
			{"Pizza", "Large pepperoni pizza", "https://via.placeholder.com/200?text=Pizza", 18.99, 3},
		}

		for _, p := range sampleProducts {
			// Generate random stock on hand between 10 and 100
			stockOnHand := 10 + (len(p.name) % 91) // Simple way to get varied stock
			db.Exec("INSERT INTO products (name, description, price, image_url, category_id, stock_on_hand) VALUES ($1, $2, $3, $4, $5, $6)",
				p.name, p.description, p.price, p.imageURL, p.categoryID, stockOnHand)
		}
	}

	return nil
}

func (app *App) getCategories(w http.ResponseWriter, r *http.Request) {
	rows, err := app.DB.Query("SELECT id, name FROM categories ORDER BY name")
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var categories []Category
	for rows.Next() {
		var c Category
		if err := rows.Scan(&c.ID, &c.Name); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		categories = append(categories, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(categories)
}

func (app *App) getProducts(w http.ResponseWriter, r *http.Request) {
	rows, err := app.DB.Query(`
		SELECT p.id, p.name, p.description, p.price, p.image_url, p.category_id, c.name, COALESCE(p.stock_on_hand, 0)
		FROM products p
		LEFT JOIN categories c ON p.category_id = c.id
		ORDER BY p.name
	`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var products []Product
	for rows.Next() {
		var p Product
		if err := rows.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.ImageURL, &p.CategoryID, &p.Category, &p.StockOnHand); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		products = append(products, p)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(products)
}

func (app *App) getProductsByCategory(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	categoryID, err := strconv.Atoi(vars["categoryId"])
	if err != nil {
		http.Error(w, "Invalid category ID", http.StatusBadRequest)
		return
	}

	rows, err := app.DB.Query(`
		SELECT p.id, p.name, p.description, p.price, p.image_url, p.category_id, c.name, COALESCE(p.stock_on_hand, 0)
		FROM products p
		LEFT JOIN categories c ON p.category_id = c.id
		WHERE p.category_id = $1
		ORDER BY p.name
	`, categoryID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var products []Product
	for rows.Next() {
		var p Product
		if err := rows.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.ImageURL, &p.CategoryID, &p.Category, &p.StockOnHand); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		products = append(products, p)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(products)
}

func (app *App) searchProducts(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query().Get("q")
	
	// Log the search query for debugging
	log.Printf("Search request received with query: '%s'", query)
	
	if query == "" || len(query) == 0 {
		log.Println("Empty search query, returning all products")
		app.getProducts(w, r)
		return
	}

	// Sanitize query to prevent SQL injection (though parameterized queries already protect us)
	searchPattern := "%" + query + "%"
	
	rows, err := app.DB.Query(`
		SELECT p.id, p.name, p.description, p.price, p.image_url, p.category_id, c.name, COALESCE(p.stock_on_hand, 0)
		FROM products p
		LEFT JOIN categories c ON p.category_id = c.id
		WHERE p.name ILIKE $1 OR p.description ILIKE $1
		ORDER BY p.name
	`, searchPattern)
	if err != nil {
		log.Printf("Database error in search: %v", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var products []Product
	for rows.Next() {
		var p Product
		if err := rows.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.ImageURL, &p.CategoryID, &p.Category, &p.StockOnHand); err != nil {
			log.Printf("Error scanning product: %v", err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		products = append(products, p)
	}

	log.Printf("Search returned %d products", len(products))
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(products)
}

func generateTransactionNo() string {
	timestamp := time.Now().Format("20060102150405")
	random := fmt.Sprintf("%04d", time.Now().UnixNano()%10000)
	return fmt.Sprintf("TXN-%s-%s", timestamp, random)
}

func (app *App) createTransaction(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Subtotal      float64    `json:"subtotal"`
		Tax           float64    `json:"tax"`
		Total         float64    `json:"total"`
		PaymentMethod string     `json:"paymentMethod"`
		Items         []CartItem `json:"items"`
		CustomerName  *string    `json:"customerName,omitempty"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Generate transaction number
	transactionNo := generateTransactionNo()

	// Convert items to JSON
	itemsJSON, err := json.Marshal(req.Items)
	if err != nil {
		http.Error(w, "Failed to serialize items", http.StatusInternalServerError)
		return
	}

	// Insert transaction (customer_name is optional, can be null)
	var transactionID int
	customerName := req.CustomerName // Can be nil or empty
	err = app.DB.QueryRow(`
		INSERT INTO transactions (transaction_no, subtotal, tax, total, payment_method, items, customer_name)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id
	`, transactionNo, req.Subtotal, req.Tax, req.Total, req.PaymentMethod, string(itemsJSON), customerName).Scan(&transactionID)

	if err != nil {
		log.Printf("Error creating transaction: %v", err)
		http.Error(w, "Failed to create transaction", http.StatusInternalServerError)
		return
	}

	// Return transaction
	transaction := Transaction{
		ID:            transactionID,
		TransactionNo: transactionNo,
		Subtotal:      req.Subtotal,
		Tax:           req.Tax,
		Total:         req.Total,
		PaymentMethod: req.PaymentMethod,
		Items:         string(itemsJSON),
		CustomerName:  customerName,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(transaction)
}

func (app *App) getTransactions(w http.ResponseWriter, r *http.Request) {
	rows, err := app.DB.Query(`
		SELECT id, transaction_no, subtotal, tax, total, payment_method, items, customer_name, created_at
		FROM transactions
		ORDER BY created_at DESC
	`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var transactions []Transaction
	for rows.Next() {
		var t Transaction
		var createdAt time.Time
		var customerName sql.NullString
		if err := rows.Scan(&t.ID, &t.TransactionNo, &t.Subtotal, &t.Tax, &t.Total, &t.PaymentMethod, &t.Items, &customerName, &createdAt); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		t.CreatedAt = createdAt.Format("2006-01-02 15:04:05")
		if customerName.Valid {
			t.CustomerName = &customerName.String
		}
		transactions = append(transactions, t)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(transactions)
}

func (app *App) login(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	var storedPassword string
	err := app.DB.QueryRow("SELECT password FROM operators WHERE username = $1", req.Username).Scan(&storedPassword)
	if err != nil {
		http.Error(w, "Invalid username or password", http.StatusUnauthorized)
		return
	}

	if req.Password != storedPassword {
		http.Error(w, "Invalid username or password", http.StatusUnauthorized)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"message":  "login successful",
		"username": req.Username,
	})
}

