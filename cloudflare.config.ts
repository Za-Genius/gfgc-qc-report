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
			GFGC_QC_REPORT: bindings.d1({
				id: "87a81d97-c60c-4eee-bee0-9dabb8979ae6",
				name: "gfgc-qc-report",
			}),
			GFGC_QC_AUTH_SESSION: bindings.kv({
				id: "22d2702a60d0488c92532e704b5ac995"
			})
		}

	}
});
