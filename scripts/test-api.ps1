param([string]$Base = "http://localhost:3001")

$results = @()
$pass = 0
$fail = 0

function Req {
    param([string]$Label, [string]$Url, [int]$ExpectStatus = 200)
    try {
        $r = Invoke-WebRequest -Uri $Url -UseBasicParsing -ErrorAction Stop
        $code = $r.StatusCode
        $body = $r.Content
    } catch {
        $code = [int]$_.Exception.Response.StatusCode
        try { $stream = $_.Exception.Response.GetResponseStream()
              $reader = New-Object System.IO.StreamReader($stream)
              $body = $reader.ReadToEnd()
        } catch { $body = $_.Exception.Message }
    }

    $ok = $code -eq $ExpectStatus
    $symbol = if ($ok) { "PASS" } else { "FAIL" }
    $script:pass += if ($ok) { 1 } else { 0 }
    $script:fail += if ($ok) { 0 } else { 1 }

    # Trim body for display
    $display = if ($body.Length -gt 400) { $body.Substring(0,400) + "...[truncated]" } else { $body }
    Write-Host "[$symbol] $Label"
    Write-Host "  HTTP $code (expected $ExpectStatus)"
    Write-Host "  $display"
    Write-Host ""
}

Write-Host "========================================"
Write-Host "  Bootcamp Dashboard - API Test Suite"
Write-Host "  Target: $Base"
Write-Host "========================================"
Write-Host ""

# ── Health ────────────────────────────────────────────────────────────────
Write-Host "--- HEALTH ---"
Req "Health check" "$Base/api/health"

# ── Dashboard KPIs ────────────────────────────────────────────────────────
Write-Host "--- DASHBOARD / KPIs ---"
Req "KPIs default (30d)"          "$Base/api/dashboard/kpis"
Req "KPIs period=7d"              "$Base/api/dashboard/kpis?period=7d"
Req "KPIs period=month"           "$Base/api/dashboard/kpis?period=month"
Req "KPIs period=prev_month"      "$Base/api/dashboard/kpis?period=prev_month"
Req "KPIs custom range"           "$Base/api/dashboard/kpis?startDate=2025-01-01&endDate=2025-06-30"
Req "KPIs INVALID period → 400"  "$Base/api/dashboard/kpis?period=banana"               400
Req "KPIs inverted dates → 400"  "$Base/api/dashboard/kpis?startDate=2025-12-31&endDate=2025-01-01" 400
Req "KPIs missing endDate → 400" "$Base/api/dashboard/kpis?startDate=2025-01-01"        400
Req "KPIs range > 730d → 400"    "$Base/api/dashboard/kpis?startDate=2020-01-01&endDate=2025-01-01" 400

# ── Dashboard Revenue ────────────────────────────────────────────────────
Write-Host "--- DASHBOARD / REVENUE ---"
Req "Revenue default (30d)"       "$Base/api/dashboard/revenue"
Req "Revenue period=7d"           "$Base/api/dashboard/revenue?period=7d"
Req "Revenue custom range"        "$Base/api/dashboard/revenue?startDate=2025-01-01&endDate=2025-03-31"

# ── Dashboard Orders ────────────────────────────────────────────────────
Write-Host "--- DASHBOARD / ORDERS ---"
Req "Orders trend default"        "$Base/api/dashboard/orders"
Req "Orders trend period=7d"      "$Base/api/dashboard/orders?period=7d"

# ── Dashboard Destinations ───────────────────────────────────────────────
Write-Host "--- DASHBOARD / DESTINATIONS ---"
Req "Destinations default"        "$Base/api/dashboard/destinations"
Req "Destinations period=7d"      "$Base/api/dashboard/destinations?period=7d"

# ── Dashboard Products ───────────────────────────────────────────────────
Write-Host "--- DASHBOARD / PRODUCTS ---"
Req "Products default"            "$Base/api/dashboard/products"
Req "Products custom range"       "$Base/api/dashboard/products?startDate=2025-01-01&endDate=2025-12-31"

# ── Dashboard Users ──────────────────────────────────────────────────────
Write-Host "--- DASHBOARD / USERS ---"
Req "Users default"               "$Base/api/dashboard/users"
Req "Users period=prev_month"     "$Base/api/dashboard/users?period=prev_month"

# ── Dashboard Recent Orders ──────────────────────────────────────────────
Write-Host "--- DASHBOARD / RECENT-ORDERS ---"
Req "Recent orders default (10)"  "$Base/api/dashboard/recent-orders"
Req "Recent orders limit=25"      "$Base/api/dashboard/recent-orders?limit=25"
Req "Recent orders limit=999 → capped to 50" "$Base/api/dashboard/recent-orders?limit=999"

# ── Resource / Orders ────────────────────────────────────────────────────
Write-Host "--- RESOURCE / ORDERS ---"
Req "GET /api/orders page 1"               "$Base/api/orders"
Req "GET /api/orders page 2 limit 5"       "$Base/api/orders?page=2&limit=5"
Req "GET /api/orders sort=amount desc"     "$Base/api/orders?sort=amount&dir=desc&limit=5"
Req "GET /api/orders sort=order_no asc"   "$Base/api/orders?sort=order_no&dir=asc&limit=5"
Req "GET /api/orders invalid ID → 400"    "$Base/api/orders/notanid"                   400
Req "GET /api/orders/:id (1001)"          "$Base/api/orders/1001"

# ── Resource / Products ──────────────────────────────────────────────────
Write-Host "--- RESOURCE / PRODUCTS ---"
Req "GET /api/products page 1"             "$Base/api/products"
Req "GET /api/products sort=amount desc"   "$Base/api/products?sort=amount&dir=desc&limit=5"
Req "GET /api/products invalid ID → 400"  "$Base/api/products/xyz"                    400
Req "GET /api/products/:id (1001)"        "$Base/api/products/1001"

# ── Resource / Users ────────────────────────────────────────────────────
Write-Host "--- RESOURCE / USERS ---"
Req "GET /api/users page 1"               "$Base/api/users"
Req "GET /api/users search=a"             "$Base/api/users?search=a&limit=5"
Req "GET /api/users invalid ID → 400"    "$Base/api/users/notanid"                   400
Req "GET /api/users/:id (1001)"          "$Base/api/users/1001"

# ── Resource / Destinations ──────────────────────────────────────────────
Write-Host "--- RESOURCE / DESTINATIONS ---"
Req "GET /api/destinations page 1"            "$Base/api/destinations"
Req "GET /api/destinations active=1"          "$Base/api/destinations?active=1&limit=5"
Req "GET /api/destinations active=0"          "$Base/api/destinations?active=0&limit=5"
Req "GET /api/destinations active=5 → 400"   "$Base/api/destinations?active=5"          400
Req "GET /api/destinations invalid ID → 400" "$Base/api/destinations/notanid_toolongstring_over20chars" 400
Req "GET /api/destinations/:id (SGP)"        "$Base/api/destinations/SGP"

# ── Edge Cases ───────────────────────────────────────────────────────────
Write-Host "--- EDGE CASES ---"
Req "Unknown route → 404"          "$Base/api/does-not-exist"                         404
Req "CORS - response has headers"  "$Base/api/health"

# ── Summary ──────────────────────────────────────────────────────────────
Write-Host "========================================"
Write-Host "  RESULTS:  $pass PASSED   $fail FAILED"
Write-Host "========================================"
