import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { ClanStatsChoice } from "#/api/clans";
import type { SessionUser } from "#/api/session";
import { NotFoundPage } from "#/components/NotFoundPage";
import { chooseMode } from "#/domain/modes";
import { addressIn } from "#/domain/languages";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { Clan } from "#/pages/Clan/Clan";
import { clanPlaysQuery, clanQuery, clanStatsQuery, rankedMembersQuery } from "#/queries/clans";
import { load, loadOrNotFound, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { languageLinks } from "./-languageLinks";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { modeParam, variantParam } from "./-searchParams";

const searchSchema = z.object({ mode: modeParam, rx: variantParam });

/** Without a mode in the address, players see their favourite one. */
const toChoice = (
  clanId: number,
  { mode, rx }: z.infer<typeof searchSchema>,
  user: SessionUser | null,
): ClanStatsChoice => ({ clanId, ...chooseMode({ mode, variant: rx }, user?.favourite_mode) });

export const Route = createFileRoute("/c/$clan")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, params, deps }) => {
    const [user, { id, name, tag, description, icon }] = await Promise.all([
      load(queryClient, sessionQuery),
      loadOrNotFound(queryClient, clanQuery(params.clan)),
    ]);
    // Clans have their id in the address. Their names lead there.
    if (params.clan !== String(id)) {
      throw redirect({ to: "/c/$clan", params: { clan: String(id) }, search: true, replace: true });
    }
    const choice = toChoice(id, deps, user);
    startLoading(queryClient, clanStatsQuery(choice));
    startLoading(queryClient, rankedMembersQuery(choice));
    startLoading(queryClient, clanPlaysQuery(choice));
    return { id, name, tag, description, icon };
  },
  head: ({ match, loaderData: clan }) => {
    const { t, language } = match.context.i18n;
    if (!clan) return { meta: match.status === "notFound" ? [pageTitle(t("Clan not found"))] : [] };
    // Without the mode, which only changes the statistics that are shown.
    const path = `/c/${clan.id}`;
    return {
      meta: [
        pageTitle(t("{{ clan }}'s Clan Page", { clan: clan.name })),
        ...socialTags({
          title: `[${clan.tag}] ${clan.name}`,
          description: clan.description || t("A clan on Akatsuki"),
          image: clan.icon || logoUrl,
          path: addressIn(path, language),
        }),
      ],
      links: languageLinks(path, language),
    };
  },
  component: ClanRoute,
  notFoundComponent: () => <NotFoundPage what="clan" />,
});

function ClanRoute() {
  const { id } = Route.useLoaderData();
  const { search } = useLiveAddress(searchSchema);
  return <Clan key={id} choice={toChoice(id, search, useSession())} />;
}
