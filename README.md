# Espelho Android via USB (Galaxy S9)

## No celular
1. Configurações → Sobre o telefone → Informações do software → toque 7x em **Número da versão**.
2. Configurações → Opções do desenvolvedor → ative **Depuração USB**.
3. Conecte o cabo e aceite o pop-up "Permitir depuração USB".

## No PC
1. Instale o [platform-tools](https://developer.android.com/tools/releases/platform-tools) (adb) e coloque no PATH.
2. `pip install pillow`
3. `python s9_mirror.py`

Clique em **Atualizar**, escolha o aparelho e **Iniciar**.
- Clique = toque; arrastar = swipe.
- Botões: Voltar, Home, Recentes, Power, Volume, Screenshot.
- Botão **scrcpy** abre o scrcpy (se instalado) para espelhamento mais fluido (~60 fps).

Obs.: o modo embutido usa `adb screencap` (~3-8 fps). Para fluidez máxima, use o scrcpy.
