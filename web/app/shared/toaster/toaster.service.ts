import { Injectable } from "@angular/core";
import { ToastrService } from "ngx-toastr";

/** Drop-in replacement for legacy angular2-toaster `ToasterService.pop()`. */
@Injectable()
export class ToasterService {
    constructor(private readonly toastr: ToastrService) {}

    public pop(type: string, title?: string, body?: string): void {
        const message = body ?? title ?? "";
        const toastTitle = body !== undefined ? title : undefined;
        switch (type) {
            case "success":
                this.toastr.success(message, toastTitle);
                break;
            case "error":
                this.toastr.error(message, toastTitle);
                break;
            case "warning":
                this.toastr.warning(message, toastTitle);
                break;
            case "info":
                this.toastr.info(message, toastTitle);
                break;
            default:
                this.toastr.show(message, toastTitle);
        }
    }

    public clear(): void {
        this.toastr.clear();
    }
}