"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { siteConfig } from "@/data/site";
import {
    BOOKS_META,
    getAdjacentBookEntries,
    getBookEntryById,
} from "@/data/articles";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { notFound } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Calendar,
    Check,
    ChevronLeft,
    ChevronRight,
    Copy,
    User,
} from "lucide-react";

export default function ProgramDetailsPage({ params }: { params: { id: string } }) {
    const t = useTranslations();
    const t_data = useTranslations("programs_data");
    const t_ui = useTranslations("programs_ui");
    const locale = useLocale();
    const isRtl = locale === "ar";
    const BackArrow = isRtl ? ArrowRight : ArrowLeft;
    const [copied, setCopied] = useState(false);

    const bookEntry = getBookEntryById(params.id);

    if (bookEntry) {
        const book = BOOKS_META[bookEntry.bookId];
        const { prev, next } = getAdjacentBookEntries(bookEntry.id);

        const handleCopy = async () => {
            try {
                await navigator.clipboard.writeText(bookEntry.content);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch {
                // Ignore clipboard errors in restricted environments
            }
        };

        return (
            <article className="container py-16 md:py-20 px-4 max-w-4xl mx-auto text-start">
                <Link
                    href="/programs"
                    className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors"
                >
                    <BackArrow className="w-4 h-4 mx-2" /> {t("nav.back_to_programs")}
                </Link>

                <div
                    dir="rtl"
                    className="bg-card text-card-foreground rounded-2xl border border-border/70 shadow-sm p-6 md:p-10"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-border/60">
                        <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold">
                                <BookOpen className="w-3.5 h-3.5" />
                                {book.title}
                            </span>
                            <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                                {bookEntry.section === "quotes" ? "المقولات" : "المقالات"}
                            </span>
                            {bookEntry.page && (
                                <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground font-mono">
                                    ص {bookEntry.page}
                                </span>
                            )}
                            {bookEntry.number !== undefined && (
                                <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground font-mono">
                                    #{bookEntry.number}
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-background hover:bg-muted text-xs font-medium transition-colors"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>{t_ui("copied")}</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>{t_ui("copy")}</span>
                                </>
                            )}
                        </button>
                    </div>

                    <h1 className="text-2xl md:text-4xl font-bold mb-6 leading-snug">
                        {bookEntry.title}
                    </h1>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
                        <User className="w-4 h-4" />
                        <span>{book.author}</span>
                    </div>

                    <div className="prose dark:prose-invert max-w-none text-lg leading-loose whitespace-pre-line text-justify">
                        {bookEntry.content}
                    </div>
                </div>

                {/* Previous / Next Article Navigation */}
                <div className="grid sm:grid-cols-2 gap-4 mt-8">
                    {prev ? (
                        <Link
                            href={`/programs/${prev.id}`}
                            dir="rtl"
                            className="group p-4 rounded-xl border bg-card hover:border-primary/50 transition-colors flex items-center gap-3"
                        >
                            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
                            <div className="min-w-0">
                                <div className="text-xs text-muted-foreground mb-0.5">
                                    {t_ui("prev")}
                                </div>
                                <div className="font-semibold text-sm truncate group-hover:text-primary">
                                    {prev.title}
                                </div>
                            </div>
                        </Link>
                    ) : (
                        <div />
                    )}

                    {next && (
                        <Link
                            href={`/programs/${next.id}`}
                            dir="rtl"
                            className="group p-4 rounded-xl border bg-card hover:border-primary/50 transition-colors flex items-center justify-between gap-3"
                        >
                            <div className="min-w-0">
                                <div className="text-xs text-muted-foreground mb-0.5">
                                    {t_ui("next")}
                                </div>
                                <div className="font-semibold text-sm truncate group-hover:text-primary">
                                    {next.title}
                                </div>
                            </div>
                            <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
                        </Link>
                    )}
                </div>
            </article>
        );
    }

    const program = siteConfig.programs.find((prog) => prog.id.toString() === params.id);

    if (!program) {
        notFound();
    }

    return (
        <article className="container py-20 px-4 max-w-4xl mx-auto text-start">
            <Link href="/programs" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors">
                <BackArrow className="w-4 h-4 mx-2" /> {t("nav.back_to_programs")}
            </Link>

            <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-xl mb-10 group">
                <Image
                    src={program.image}
                    alt={t_data(`item${program.id}.title`)}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 end-6 text-white text-end">
                    <div className="flex items-center gap-4 text-sm font-medium mb-2">
                        <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full"><Calendar className="w-3 h-3" /> {program.date}</span>
                        <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full"><User className="w-3 h-3" /> {t("metadata.title")}</span>
                    </div>
                </div>
            </div>

            <h1 className="text-3xl md:text-5xl font-bold mb-8 leading-tight">{t_data(`item${program.id}.title`)}</h1>

            <div className="prose dark:prose-invert max-w-none text-lg leading-loose">
                <p className="text-xl text-muted-foreground font-medium mb-8 border-s-4 border-primary ps-6">
                    {t_data(`item${program.id}.excerpt`)}
                </p>

                <div className="whitespace-pre-line text-start lg:text-justify">
                    {t_data(`item${program.id}.content`)}
                </div>
            </div>
        </article>
    );
}
