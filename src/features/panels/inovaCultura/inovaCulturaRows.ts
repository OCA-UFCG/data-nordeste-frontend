// Tabelas-base e não a view: `cult_inova.vw_inova` não tem a dimensão
// categoria (decisão do time em 03/12/2026). O schema existe só no banco gamma.
export const INOVA_LINHAS_SQL = `SELECT uf, estado, categoria, inscritos, habilitados, selecionados FROM cult_inova.inova ORDER BY uf, categoria`;

export const INOVA_PROJETOS_SQL = `SELECT titulo_projeto, categoria, uf, municipio, subvencao, contrapartida, valor_total, latitude, longitude FROM cult_inova.selecionados ORDER BY uf, municipio`;
