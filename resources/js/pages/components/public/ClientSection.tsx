import type { ClientRecord, SectionRecord } from "@/types/portfolio";

type ClientWithLogo = ClientRecord & { logo_path: string };

function ClientCard({ client }: { client: ClientWithLogo }) {
    const card = (
        <div className="flex aspect-[1.7] items-center justify-center bg-elevated/50 px-6">
            <img
                src={client.logo_path}
                alt="Client logo"
                className="max-h-14 max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
            />
        </div>
    );
    const className =
        "group block overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

    return (
        <li>
            {client.url ? (
                <a
                    href={client.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit client website (opens in a new tab)"
                    className={className}
                >
                    {card}
                </a>
            ) : (
                <div className={className}>{card}</div>
            )}
        </li>
    );
}

const ClientSection = ({
    clients,
    section,
}: {
    clients: ClientRecord[];
    section: SectionRecord;
}) => {
    const visibleClients = clients
        .filter(
            (client): client is ClientWithLogo =>
                client.enabled && client.logo_path !== null && client.logo_path !== "",
        )
        .sort((a, b) => a.position - b.position);

    return (
        <section className="section-y border-t border-line">
            <div className="container-page">
                <div className="mx-auto max-w-2xl text-center">
                    {/* <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                        {section.name}
                    </p> */}

                    {section.heading && (
                        <h2 className="mt-3 tracking-tight text-ink">
                            {section.heading}
                        </h2>
                    )}
                    {section.subheading && (
                        <p className="mt-3 text-[15px] leading-relaxed text-muted">
                            {section.subheading}
                        </p>
                    )}
                </div>

                <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                    {visibleClients.map((client) => (
                        <ClientCard key={client.id} client={client} />
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default ClientSection;
