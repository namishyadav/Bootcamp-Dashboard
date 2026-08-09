$base = "http://localhost:3001"
$pass = 0; $fail = 0

function Req([string]$label, [string]$url, [int]$expect = 200) {
    try {
        $r    = Invoke-WebRequest -Uri $url -UseBasicParsing -ErrorAction Stop
        $code = $r.StatusCode
        $body = $r.Content
    } catch {
        $code = [int]$_.Exception.Response.StatusCode
        try {
            $s = $_.Exception.Response.GetResponseStream()
            $body = (New-Object System.IO.StreamReader($s)).ReadToEnd()
        } catch { $body = "" }
    }

    if ($code -eq $expect) {
        $script:pass++
        Write-Host "[PASS] $label  (HTTP $code)"
    } else {
        $script:fail++
        $short = if ($body.Length -gt 200) { $body.Substring(0, 200) } else { $body }
        Write-Host "[FAIL] $label  (HTTP $code, expected $expect)"
        Write-Host "       $short"
    }
}

Write-Host ""
Write-Host "=== HEALTH ==="
Req "Health"                      "$base/api/health"

Write-Host ""
Write-Host "=== DASHBOARD KPIs ==="
Req "KPIs 30d"                    "$base/api/dashboard/kpis"
Req "KPIs 7d"                     "$base/api/dashboard/kpis?period=7d"
Req "KPIs month"                  "$base/api/dashboard/kpis?period=month"
Req "KPIs prev_month"             "$base/api/dashboard/kpis?period=prev_month"
Req "KPIs custom range"           "$base/api/dashboard/kpis?startDate=2025-01-01&endDate=2025-12-31"
Req "KPIs bad period → 400"      "$base/api/dashboard/kpis?period=banana"                           400
Req "KPIs inverted dates → 400"  "$base/api/dashboard/kpis?startDate=2025-12-31&endDate=2025-01-01" 400
Req "KPIs missing endDate → 400" "$base/api/dashboard/kpis?startDate=2025-01-01"                    400
Req "KPIs >730d → 400"           "$base/api/dashboard/kpis?startDate=2020-01-01&endDate=2025-01-01" 400

Write-Host ""
Write-Host "=== DASHBOARD REVENUE ==="
Req "Revenue 30d"                 "$base/api/dashboard/revenue"
Req "Revenue 7d"                  "$base/api/dashboard/revenue?period=7d"
Req "Revenue custom"              "$base/api/dashboard/revenue?startDate=2025-01-01&endDate=2025-06-30"

Write-Host ""
Write-Host "=== DASHBOARD ORDERS TREND ==="
Req "Orders trend 30d"            "$base/api/dashboard/orders"
Req "Orders trend 7d"             "$base/api/dashboard/orders?period=7d"

Write-Host ""
Write-Host "=== DASHBOARD DESTINATIONS ==="
Req "Destinations 30d"            "$base/api/dashboard/destinations"
Req "Destinations 7d"             "$base/api/dashboard/destinations?period=7d"

Write-Host ""
Write-Host "=== DASHBOARD PRODUCTS ==="
Req "Products 30d"                "$base/api/dashboard/products"
Req "Products custom"             "$base/api/dashboard/products?startDate=2025-01-01&endDate=2025-12-31"

Write-Host ""
Write-Host "=== DASHBOARD USERS ==="
Req "Users 30d"                   "$base/api/dashboard/users"
Req "Users prev_month"            "$base/api/dashboard/users?period=prev_month"

Write-Host ""
Write-Host "=== DASHBOARD RECENT ORDERS ==="
Req "Recent orders default"       "$base/api/dashboard/recent-orders"
Req "Recent orders limit=25"      "$base/api/dashboard/recent-orders?limit=25"
Req "Recent orders limit=999"     "$base/api/dashboard/recent-orders?limit=999"

Write-Host ""
Write-Host "=== RESOURCE / ORDERS ==="
Req "Orders list"                 "$base/api/orders"
Req "Orders page=2 limit=5"       "$base/api/orders?page=2&limit=5"
Req "Orders sort amount desc"     "$base/api/orders?sort=amount&dir=desc&limit=5"
Req "Orders/:id 1001"             "$base/api/orders/1001"
Req "Orders/:id bad → 400"       "$base/api/orders/notanid"  400

Write-Host ""
Write-Host "=== RESOURCE / PRODUCTS ==="
Req "Products list"               "$base/api/products"
Req "Products sort amount desc"   "$base/api/products?sort=amount&dir=desc&limit=5"
Req "Products/:id 1001"           "$base/api/products/1001"
Req "Products/:id bad → 400"     "$base/api/products/xyz"    400

Write-Host ""
Write-Host "=== RESOURCE / USERS ==="
Req "Users list"                  "$base/api/users"
Req "Users search"                "$base/api/users?search=a&limit=5"
Req "Users/:id 1001"              "$base/api/users/1001"
Req "Users/:id bad → 400"        "$base/api/users/notanid"   400

Write-Host ""
Write-Host "=== RESOURCE / DESTINATIONS ==="
Req "Destinations list"           "$base/api/destinations"
Req "Destinations active=1"       "$base/api/destinations?active=1&limit=5"
Req "Destinations active=0"       "$base/api/destinations?active=0&limit=5"
Req "Destinations/:id SGP"        "$base/api/destinations/SGP"
Req "Destinations active=5 → 400" "$base/api/destinations?active=5"                               400
Req "Destinations/:id toolong → 400" "$base/api/destinations/TOOLONGSTRINGEXCEEDS20CHARS"         400

Write-Host ""
Write-Host "=== EDGE CASES ==="
Req "Unknown route → 404"         "$base/api/does-not-exist"  404

Write-Host ""
Write-Host "========================================"
Write-Host "  TOTAL: $($pass + $fail)  |  PASSED: $pass  |  FAILED: $fail"
Write-Host "========================================"
