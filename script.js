// Controle de Inicialização
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('dashboard-rapido').style.display = 'none';
});

// Envio de Cadastro e Lógica de Priorização
document.getElementById('form-cadastro').addEventListener('submit', function(e) {
    e.preventDefault();

    const nome = document.getElementById('nome').value;
    const renda = parseFloat(document.getElementById('renda').value);
    const dependentes = parseInt(document.getElementById('dependentes').value);
    const endereco = document.getElementById('endereco').value;
    const congregacao = document.getElementById('congregacao').value;

    // Cálculo da Renda per Capita para priorização
    const rendaPerCapita = renda / (dependentes + 1);
    let prioridade = "BAIXA";
    if (rendaPerCapita <= 218) prioridade = "ALTA";
    else if (rendaPerCapita <= 706) prioridade = "MÉDIA";

    const novaFamilia = {
        id: Date.now(),
        nome,
        renda,
        dependentes,
        endereco,
        congregacao,
        prioridade,
        data: new Date().toLocaleDateString('pt-BR')
    };

    // Salvando no LocalStorage
    let familias = JSON.parse(localStorage.getItem('familias_ad_marechal')) || [];
    familias.push(novaFamilia);
    localStorage.setItem('familias_ad_marechal', JSON.stringify(familias));

    this.reset();
    alert("Cadastro realizado com sucesso! Suas informações foram enviadas para análise da liderança.");
});

// Funções de Acesso Administrativo
function acessoAdmin() {
    const senha = prompt("Digite a senha de acesso:");
    if (senha === "adm123") {
        document.getElementById('dashboard-rapido').style.display = 'block';
        renderizarLista();
        document.getElementById('dashboard-rapido').scrollIntoView({ behavior: 'smooth' });
    } else {
        alert("Senha incorreta.");
    }
}

function logoutAdmin() {
    document.getElementById('dashboard-rapido').style.display = 'none';
    window.scrollTo(0, 0);
}

// Renderização da Lista Ordenada
function renderizarLista() {
    const statusDiv = document.getElementById('status-cestas');
    let familias = JSON.parse(localStorage.getItem('familias_ad_marechal')) || [];

    if (familias.length === 0) {
        statusDiv.innerHTML = "<p>Nenhum cadastro encontrado.</p>";
        return;
    }

    // Ordenação: Prioridade ALTA no topo
    familias.sort((a, b) => (a.prioridade === 'ALTA' ? -1 : 1));

    statusDiv.innerHTML = familias.map(f => `
        <div style="border-bottom: 1px solid #eee; margin-bottom: 10px; padding: 10px; border-left: 5px solid ${f.prioridade === 'ALTA' ? '#e74c3c' : '#27ae60'}">
            <strong>${f.nome}</strong> - <span style="color: ${f.prioridade === 'ALTA' ? '#e74c3c' : '#27ae60'}">${f.prioridade}</span><br>
            <small><strong>Congregação:</strong> ${f.congregacao}</small><br>
            <small>Endereço: ${f.endereco}</small><br>
            <small>Data: ${f.data}</small>
        </div>
    `).join('');
}

// Exportação CSV para Relatórios
document.getElementById('btn-exportar').addEventListener('click', function() {
    const familias = JSON.parse(localStorage.getItem('familias_ad_marechal')) || [];
    if (familias.length === 0) return;

    let csvContent = "Nome;Prioridade;Congregacao;Endereco;Data\n";
    familias.forEach(f => {
        csvContent += `${f.nome};${f.prioridade};${f.congregacao};${f.endereco};${f.data}\n`;
    });

    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "relatorio_distribuicao_cestas.csv";
    link.click();
});