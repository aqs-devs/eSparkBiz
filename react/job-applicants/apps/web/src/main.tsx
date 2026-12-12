import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { RouterProvider } from 'react-router';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import './lib/apiClient';
import router from './app/router.js';
import { ThemeProvider } from '@job-applicants/ui/components/theme-provider';
import i18n from './i18n';
import { TooltipProvider } from '@job-applicants/ui/components/tooltip';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { LoadingApplicants } from './modules/applicants/sections/basic-info/LoadingApplicants';

function App() {
    useEffect(() => {
        const updateDocumentDirection = (language = i18n.language) => {
            const lang = String(language ?? 'en');
            document.documentElement.lang = lang;
            document.documentElement.dir = i18n.dir(lang);
        };

        updateDocumentDirection();
        i18n.on('languageChanged', updateDocumentDirection);

        return () => {
            i18n.off('languageChanged', updateDocumentDirection);
        };
    }, []);

    return (
        <>
            <NuqsAdapter>
                <RouterProvider router={router} fallbackElement={<LoadingApplicants />} />
            </NuqsAdapter>
        </>
    );
}

const root = createRoot(document.getElementById('root')!);

root.render(
    <QueryClientProvider client={queryClient}>
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <TooltipProvider>
                <App />
            </TooltipProvider>
        </ThemeProvider>
    </QueryClientProvider>,
);
