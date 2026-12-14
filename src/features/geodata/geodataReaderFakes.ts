/**
 * Leitor de arquivos GeoJSON falso: serve o conteúdo por caminho absoluto e
 * anota cada leitura, para os testes provarem o que foi lido (e o cache).
 *
 * @example const fake = new GeodataReaderFake(new Map([[path, json]])); await readGeodataJson(root, ["vector", "estados.geojson"], fake.read); fake.reads // [path]
 */
export class GeodataReaderFake {
  readonly reads: string[] = [];
  private readonly files: Map<string, string>;

  constructor(files: Map<string, string>) {
    this.files = files;
  }

  read = async (absolutePath: string): Promise<string> => {
    this.reads.push(absolutePath);
    const content = this.files.get(absolutePath);

    if (content === undefined) throw new Error(`ENOENT: ${absolutePath}`);

    return content;
  };
}
