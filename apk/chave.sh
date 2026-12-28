#!/bin/bash
# Prepara a chave que assina os APKs. Uso no GitHub: chave.sh ARQUIVO, com CHAVE_BASE64 e CHAVE_SENHA no ambiente.
# Acha sozinho o nome da chave e escreve as variáveis que o build.gradle lê.
set -euo pipefail
echo "$CHAVE_BASE64" | tr -d '[:space:]' | base64 -d > "$1"
lista=$(LC_ALL=C keytool -J-Duser.language=en -list -v -keystore "$1" -storepass:env CHAVE_SENHA) || { echo "A chave não abriu com essa senha" >&2; exit 1; }
nome=$(sed -n 's/^Alias name: //p' <<< "$lista" | head -1)
grep -q PrivateKeyEntry <<< "$lista" && [ -n "$nome" ] || { echo "O arquivo não tem uma chave de assinatura" >&2; exit 1; }
grep -m1 'SHA256:' <<< "$lista" >&2
echo "CHAVE_ARQUIVO=$1"
echo "CHAVE_NOME=$nome"
