import { Link } from '@inertiajs/react';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { home } from '@/routes';

const connections = [
    'M101 170 C142 142 164 112 214 98',
    'M101 190 C142 218 164 258 214 272',
    'M256 95 H389',
    'M256 275 H389',
    'M431 98 C470 100 490 153 514 171',
    'M431 272 C470 270 490 207 514 189',
    'M554 170 C588 145 607 111 630 98',
    'M554 190 C588 215 607 255 630 272',
];

function BrandMark() {
    return (
        <svg
            className="abytex-mark"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M7 12h9m0 0 7 8m-7-8 7-8M23 20h10"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="7" cy="12" r="3" fill="currentColor" />
            <circle cx="23" cy="4" r="3" fill="currentColor" />
            <circle cx="23" cy="20" r="3" fill="currentColor" />
            <circle cx="33" cy="20" r="3" fill="currentColor" />
        </svg>
    );
}

function TraceGraph() {
    const reduceMotion = useReducedMotion() ?? false;
    const initial = reduceMotion ? false : { opacity: 0, scale: 0.94 };

    return (
        <motion.figure
            className="trace-visual"
            aria-labelledby="trace-visual-title"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.38,
                ease: [0.22, 1, 0.36, 1],
                delay: reduceMotion ? 0 : 0.16,
            }}
        >
            <figcaption className="trace-visual-heading">
                <span id="trace-visual-title">Un recorrido conectado</span>
                <span className="trace-visual-caption">VISTA CONCEPTUAL</span>
            </figcaption>

            <svg
                className="trace-graph"
                viewBox="0 0 720 360"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-labelledby="trace-graph-title trace-graph-description"
            >
                <title id="trace-graph-title">
                    Trazabilidad de requerimientos
                </title>
                <desc id="trace-graph-description">
                    Un requerimiento se conecta con los repositorios frontend y
                    backend, sus pull requests, las evidencias, el despliegue y
                    el reporte Excel.
                </desc>
                <defs>
                    <pattern
                        id="trace-grid"
                        width="24"
                        height="24"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M24 0H0V24"
                            className="trace-grid-line"
                            fill="none"
                        />
                    </pattern>
                </defs>

                <rect width="720" height="360" fill="url(#trace-grid)" />

                {connections.map((path, index) => (
                    <motion.path
                        key={path}
                        d={path}
                        className={`trace-edge ${index < 2 || index > 5 ? 'trace-edge--mint' : 'trace-edge--violet'}`}
                        initial={
                            reduceMotion
                                ? false
                                : { pathLength: 0, opacity: 0.25 }
                        }
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                            duration: 0.9,
                            ease: [0.22, 1, 0.36, 1],
                            delay: reduceMotion ? 0 : 0.18 + index * 0.06,
                        }}
                    />
                ))}

                {!reduceMotion && (
                    <>
                        <motion.circle
                            className="trace-event trace-event--mint"
                            r="4"
                            animate={{
                                cx: [90, 160, 235, 410, 520, 650, 650],
                                cy: [180, 138, 95, 95, 180, 95, 275],
                            }}
                            transition={{
                                duration: 5.8,
                                ease: 'linear',
                                repeat: Infinity,
                                repeatDelay: 1.1,
                            }}
                        />
                        <motion.circle
                            className="trace-event trace-event--violet"
                            r="3.5"
                            animate={{
                                cx: [90, 160, 235, 410, 520, 650],
                                cy: [180, 222, 275, 275, 180, 275],
                            }}
                            transition={{
                                duration: 5.4,
                                ease: 'linear',
                                repeat: Infinity,
                                repeatDelay: 2.2,
                                delay: 1.4,
                            }}
                        />
                    </>
                )}

                <motion.g
                    className="trace-node trace-node--requirement"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.2,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="80" cy="180" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="80"
                        y="184"
                        textAnchor="middle"
                    >
                        R
                    </text>
                    <text
                        className="trace-node-label"
                        x="80"
                        y="224"
                        textAnchor="middle"
                    >
                        Requerimiento
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--repo"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.28,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="235" cy="95" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="235"
                        y="99"
                        textAnchor="middle"
                    >
                        FE
                    </text>
                    <text
                        className="trace-node-label"
                        x="235"
                        y="139"
                        textAnchor="middle"
                    >
                        Frontend
                    </text>
                    <text
                        className="trace-node-detail"
                        x="235"
                        y="154"
                        textAnchor="middle"
                    >
                        Repositorio
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--repo"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.34,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="235" cy="275" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="235"
                        y="279"
                        textAnchor="middle"
                    >
                        BE
                    </text>
                    <text
                        className="trace-node-label"
                        x="235"
                        y="319"
                        textAnchor="middle"
                    >
                        Backend
                    </text>
                    <text
                        className="trace-node-detail"
                        x="235"
                        y="334"
                        textAnchor="middle"
                    >
                        Repositorio
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--pull"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.4,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="410" cy="95" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="410"
                        y="99"
                        textAnchor="middle"
                    >
                        PR
                    </text>
                    <text
                        className="trace-node-label"
                        x="410"
                        y="139"
                        textAnchor="middle"
                    >
                        Pull request
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--pull"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.46,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="410" cy="275" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="410"
                        y="279"
                        textAnchor="middle"
                    >
                        PR
                    </text>
                    <text
                        className="trace-node-label"
                        x="410"
                        y="319"
                        textAnchor="middle"
                    >
                        Pull request
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--evidence"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.52,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="535" cy="180" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="535"
                        y="184"
                        textAnchor="middle"
                    >
                        EV
                    </text>
                    <text
                        className="trace-node-label"
                        x="535"
                        y="224"
                        textAnchor="middle"
                    >
                        Evidencias
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--deploy"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.58,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="650" cy="95" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="650"
                        y="99"
                        textAnchor="middle"
                    >
                        DEP
                    </text>
                    <text
                        className="trace-node-label"
                        x="650"
                        y="139"
                        textAnchor="middle"
                    >
                        Despliegue
                    </text>
                </motion.g>

                <motion.g
                    className="trace-node trace-node--report"
                    initial={initial}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : 0.64,
                    }}
                    style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                    }}
                >
                    <circle cx="650" cy="275" r="21" />
                    <text
                        className="trace-node-symbol"
                        x="650"
                        y="279"
                        textAnchor="middle"
                    >
                        XLS
                    </text>
                    <text
                        className="trace-node-label"
                        x="650"
                        y="319"
                        textAnchor="middle"
                    >
                        Reporte Excel
                    </text>
                </motion.g>
            </svg>

            <p className="sr-only">
                Requerimiento conectado a los repositorios frontend y backend,
                sus pull requests, las evidencias, el despliegue y el reporte
                Excel.
            </p>

            <div className="trace-mobile-flow" aria-hidden="true">
                <div className="trace-mobile-origin">
                    <span className="trace-mobile-symbol">R</span>
                    <span>Requerimiento</span>
                </div>
                <div className="trace-mobile-branches">
                    <span className="trace-mobile-branch trace-mobile-branch--front">
                        <span className="trace-mobile-symbol">FE</span>
                        <span>
                            <strong>Frontend</strong>
                            <small>Repositorio · PR</small>
                        </span>
                    </span>
                    <span className="trace-mobile-branch trace-mobile-branch--back">
                        <span className="trace-mobile-symbol">BE</span>
                        <span>
                            <strong>Backend</strong>
                            <small>Repositorio · PR</small>
                        </span>
                    </span>
                </div>
                <div className="trace-mobile-outputs">
                    <span>Evidencias</span>
                    <span>Despliegue</span>
                    <span>Reporte Excel</span>
                </div>
            </div>
        </motion.figure>
    );
}

export default function AuthLoginLayout({ children }: { children: ReactNode }) {
    const reduceMotion = useReducedMotion() ?? false;

    return (
        <MotionConfig reducedMotion="user">
            <main className="abytex-auth-shell">
                <section
                    className="auth-story"
                    aria-labelledby="auth-story-title"
                >
                    <div className="auth-story-inner">
                        <Link href={home()} className="auth-brand">
                            <BrandMark />
                            <span className="auth-brand-name">
                                <strong translate="no">AbyteX</strong>
                                <span>Trace</span>
                            </span>
                        </Link>

                        <motion.div
                            className="auth-story-copy"
                            initial={
                                reduceMotion ? false : { opacity: 0, y: 12 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.34,
                                ease: [0.22, 1, 0.36, 1],
                                delay: reduceMotion ? 0 : 0.08,
                            }}
                        >
                            <h2
                                id="auth-story-title"
                                className="auth-story-title"
                            >
                                <span>Cada cambio.</span>
                                <span>Cada avance.</span>
                                <span className="auth-title-accent">
                                    Una sola historia.
                                </span>
                            </h2>
                            <p className="auth-story-description">
                                Conectamos requerimientos, código y entregas en
                                tiempo real.
                            </p>
                        </motion.div>

                        <TraceGraph />

                        <p className="auth-security-note">
                            <ShieldCheck
                                size={16}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                            <span>
                                Acceso seguro por organización y proyecto
                            </span>
                        </p>
                    </div>
                </section>

                <section
                    className="auth-form-panel"
                    aria-labelledby="login-title"
                >
                    <div className="auth-form-content">{children}</div>
                </section>
            </main>
        </MotionConfig>
    );
}
