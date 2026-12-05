import { Component, ChangeDetectionStrategy } from "@angular/core";
import { ScalarClientApiService } from "../../shared/services/scalar/scalar-client-api.service";

@Component({
    standalone: false,
    selector: "my-scalar-close",
    templateUrl: "./scalar-close.component.html",
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ["./scalar-close.component.scss"],
})
export class ScalarCloseComponent {
    constructor(private scalar: ScalarClientApiService) {}

    public closeScalar() {
        console.log("Closing Dimension...");
        this.scalar.close();
    }
}
