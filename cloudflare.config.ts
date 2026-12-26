import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "gfgc-qc-report",
		compatibilityDate: "2026-12-17",
		entrypoint: "./worker/index.ts",
		observability: {
			enabled: true
		},
		assets: {
			notFoundHandling: "single-page-application",
			runWorkerFirst: ["/api/*"]
		},
		env: {
			gfgc_qc_report: bindings.d1({
				id: "87a81d97-c60c-4eee-bee0-9dabb8979ae6",
				name: "gfgc-qc-report",
			})
		}

	}
});
