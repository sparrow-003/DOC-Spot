# TypeScript to JavaScript Converter Script
# This script removes TypeScript type annotations from .jsx files

$files = Get-ChildItem -Path "client/src/component" -Filter "*.jsx" -Recurse

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    
    # Remove interface declarations
    $content = $content -replace '(?s)interface\s+\w+\s*\{[^}]*\}', ''
    
    # Remove type annotations from function parameters: (param: Type)
    $content = $content -replace '(\w+)\s*:\s*[A-Za-z<>.\[\]|&\s]+(\)|,)', '$1$2'
    
    # Remove React.FC<Props> and similar
    $content = $content -replace ':\s*React\.FC<[^>]+>', ''
    $content = $content -replace ':\s*FC<[^>]+>', ''
    
    # Remove type annotations from variables: let/const variable: Type
    $content = $content -replace '(let|const)\s+(\w+)\s*:\s*[A-Za-z<>.\[\]|&\s]+\s*=', '$1 $2 ='
    
    # Remove type annotations from arrow functions: (e: Event) =>
    $content = $content -replace '\((\w+)\s*:\s*[A-Za-z<>.\[\]|&\s]+\)\s*=>', '($1) =>'
    
    # Remove : any
    $content = $content -replace ':\s*any\b', ''
    
    # Remove empty lines (more than 2 consecutive)
    $content = $content -replace '(\r?\n){3,}', "`r`n`r`n"
    
    # Write back to file
    Set-Content -Path $file.FullName -Value $content -NoNewline
    
    Write-Host "Cleaned TypeScript annotations from: $($file.Name)"
}

Write-Host "`nConversion complete!"
