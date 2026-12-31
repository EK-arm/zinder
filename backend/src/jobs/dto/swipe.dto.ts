import { IsNotEmpty, IsString } from "class-validator";

export class SwipeJob {
    @IsNotEmpty()
    @IsString()
    malshabId: string
}