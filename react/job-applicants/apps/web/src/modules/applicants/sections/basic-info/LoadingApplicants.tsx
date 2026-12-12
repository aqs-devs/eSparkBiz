import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LoaderCircle } from "lucide-react";

export const LoadingApplicants = () => {
    const { t } = useTranslation()
    const [isWaking, setIsWaking] = useState(false);

    useEffect(() => {
        const timeout = window.setTimeout(() => setIsWaking(true), 3000);
        return () => window.clearTimeout(timeout);
    }, []);

    return (
        <main className="flex min-h-[50vh] items-center justify-center px-6">
            <div className="flex max-w-sm flex-col items-center gap-4 text-center" role="status" aria-live="polite">
                <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">
                    {isWaking ? t('status.wakingServer') : t('status.loading')}
                </p>
            </div>
        </main>
    )
}
