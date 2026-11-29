import { useEffect } from "react";
import { usePage } from "@inertiajs/react";
import { ToastContainer, toast } from "react-toastify";

export default function FlashToast() {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash.success) {
            toast.success(flash.success);
        }
    }, [flash.success]);

    return <ToastContainer position="bottom-right" autoClose={5000} />;
}
