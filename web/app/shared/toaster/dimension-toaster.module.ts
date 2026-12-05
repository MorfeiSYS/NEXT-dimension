import { NgModule } from "@angular/core";
import { ToastrModule } from "ngx-toastr";
import { ToasterService } from "./toaster.service";

@NgModule({
    imports: [
        ToastrModule.forRoot({
            positionClass: "toast-top-right",
            preventDuplicates: true,
        }),
    ],
    providers: [ToasterService],
})
export class DimensionToasterModule {}