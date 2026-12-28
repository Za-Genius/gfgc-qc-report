import { Hono, HonoRequest } from "hono";
import { CreateProgInput } from "./programme.type";


export class ProgrammeService {
	private static instance: ProgrammeService | null = null
	private constructor() { }
	private static getInstance() {
		if (ProgrammeService.instance == null) {
			ProgrammeService.instance = new ProgrammeService()
		}
		return ProgrammeService.instance
	}

	createProgramme(input: CreateProgInput) {

	}
}

const programme = new Hono()

programme.get("/", (c) => {

})
programme.post("/", (c) => {

})
export default programme




