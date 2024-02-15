$services = @{
    ".\bff\bin\Debug\net8.0\lt_bff.dll" = "http://localhost:5000";
    ".\lt_api\bin\Debug\net8.0\lt_api.dll" = "http://localhost:5001";
}

Write-Host "Starting services..."

foreach ($service in $services.Keys) {
    $url = $services[$service]
    Start-Process -FilePath "dotnet" -ArgumentList "$service --urls $url"
}

$fe_app_path = "lt_app\lt_react_prototype"
Start-Process -FilePath "npm" -ArgumentList "run dev" -WorkingDirectory $fe_app_path