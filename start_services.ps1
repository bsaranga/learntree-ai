$services = @{
    ".\bff\bin\Debug\net8.0\lt_bff.dll" = "http://localhost:5000";
    ".\lt_api\bin\Debug\net8.0\lt_api.dll" = "http://localhost:5001";
}

Write-Host "Starting services..."

$processes = @()

foreach ($service in $services.Keys) {
    $url = $services[$service]
    $processes += Start-Process -FilePath "dotnet" -ArgumentList "$service --urls $url" -PassThru
}

$fe_app_path = "lt_app\lt_react_prototype"
$processes += Start-Process -FilePath "npm" -ArgumentList "run dev" -WorkingDirectory $fe_app_path -PassThru

function Stop-ProcessTree {
    param (
        [Parameter(Mandatory = $true)]
        [System.Diagnostics.Process]$Process
    )
    $children = Get-WmiObject Win32_Process -Filter "ParentProcessId = $($Process.Id)"
    foreach ($child in $children) {
        Stop-ProcessTree -Process (Get-Process -Id $child.ProcessId -ErrorAction SilentlyContinue)
    }
    Stop-Process -Id $Process.Id -Force -ErrorAction SilentlyContinue
}

function Stop-Services {
    Write-Host "Stopping services..."
    foreach ($process in $processes) {
        Stop-ProcessTree -Process $process
    }
}

try {
    Write-Host "Services are running. Press Ctrl+C to stop."
    do {
        Start-Sleep -Seconds 10
    }
    while ($true)
}
catch {
    Write-Host "Caught termination signal."
}
finally {
    Stop-Services
}

# Register a custom event to handle Ctrl+C (interruption)
$closeEvent = Register-EngineEvent -SourceIdentifier ([System.Management.Automation.PsEngineEvent]::Exiting) -Action {
    Stop-Services
}

Write-Host "Press Ctrl+C to stop the services."