<?php
class Database {
    public $pdo;

    public function getConnection() {
        $this->pdo = null;
        
        try {
            // Use DATABASE_URL environment variable
            $database_url = $_ENV['DATABASE_URL'] ?? getenv('DATABASE_URL');
            
            if ($database_url) {
                // Parse the PostgreSQL URL
                $url = parse_url($database_url);
                $host = $url['host'];
                $port = $url['port'] ?? 5432;
                $dbname = ltrim($url['path'], '/');
                $username = $url['user'];
                $password = $url['pass'];
                
                // Parse query string for SSL mode
                parse_str($url['query'] ?? '', $query);
                $sslmode = $query['sslmode'] ?? 'prefer';
                
                $dsn = "pgsql:host={$host};port={$port};dbname={$dbname};sslmode={$sslmode}";
                $this->pdo = new PDO($dsn, $username, $password);
            } else {
                // Fallback to individual env vars
                $host = $_ENV['PGHOST'] ?? getenv('PGHOST') ?? 'localhost';
                $dbname = $_ENV['PGDATABASE'] ?? getenv('PGDATABASE') ?? 'sada_db';
                $username = $_ENV['PGUSER'] ?? getenv('PGUSER') ?? 'postgres';
                $password = $_ENV['PGPASSWORD'] ?? getenv('PGPASSWORD') ?? '';
                $port = $_ENV['PGPORT'] ?? getenv('PGPORT') ?? '5432';
                
                $dsn = "pgsql:host=" . $host . ";port=" . $port . ";dbname=" . $dbname . ";sslmode=require";
                $this->pdo = new PDO($dsn, $username, $password);
            }
            
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $e) {
            echo "Connection error: " . $e->getMessage();
        }

        return $this->pdo;
    }
}
?>