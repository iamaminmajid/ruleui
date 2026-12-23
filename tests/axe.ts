import Axe from "@axe-core/playwright";

/** Axe can't measure contrast over the demo's grid, so scan on the grid's line colour instead: the darkest it gets behind text. */
export default class AxeBuilder extends Axe {
  private readonly target: ConstructorParameters<typeof Axe>[0]["page"];
  constructor(options: ConstructorParameters<typeof Axe>[0]) {
    super(options);
    this.target = options.page;
  }
  override async analyze() {
    const style = await this.target.addStyleTag({ content: "body { background: var(--grid) !important; }" });
    try { return await super.analyze(); } finally { await style.evaluate((el) => (el as HTMLElement).remove()); }
  }
}
