"use client";

// Blog studio > People: every account of the website, and who may use the
// Blog studio. It took over from the Users tab of the old /admin area.

import { Alert, Avatar, Badge, Button, Group, Loader, Modal, SegmentedControl, Stack, Table, Text, TextInput } from "@mantine/core";
import { IconAlertTriangle, IconSearch } from "@tabler/icons-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { friendlyError } from "@/lib/blog/admin-data";
import { giveAccess, listPeople, personLabel, removeAccess, type Person } from "@/lib/studio/people";
import { notifyError, notifyOk } from "./shared";

// How many rows are drawn at first, and how many each "Show more" adds.
const STEP = 100;

type Filter = "all" | "access";
type Change = { person: Person; give: boolean };

export default function PeopleManager() {
  const { user } = useAuth();
  const myId = String(user?.claims?.user_id || "");

  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(STEP);
  const [change, setChange] = useState<Change | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setPeople(await listPeople());
      setError("");
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const withAccess = useMemo(() => people.filter((person) => person.access).length, [people]);

  const matches = useMemo(() => {
    const words = search.trim().toLowerCase();
    return people.filter((person) => {
      if (filter === "access" && !person.access) return false;
      return !words || person.name.toLowerCase().includes(words) || person.email.toLowerCase().includes(words);
    });
  }, [people, search, filter]);

  const apply = async () => {
    if (!change) return;
    setBusy(true);
    try {
      if (change.give) await giveAccess(change.person.id);
      else await removeAccess(change.person.id);
      notifyOk(`${personLabel(change.person)} ${change.give ? "can now use" : "can no longer use"} the Blog studio.`);
      setChange(null);
      await reload();
    } catch (e) {
      notifyError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Text c="dimmed" size="sm" maw={720} mb="md">
        Everyone who has an account on the website. Choose who may use this Blog studio. A person with access can write and publish posts, and can give or remove this access for other
        accounts.
      </Text>

      <Group mb="md" gap="sm">
        <TextInput
          aria-label="Search by name or email"
          placeholder="Search by name or email"
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
            setShown(STEP);
          }}
          className="w-full sm:w-72"
        />
        <SegmentedControl
          aria-label="Show which accounts"
          value={filter}
          onChange={(value) => {
            setFilter(value as Filter);
            setShown(STEP);
          }}
          data={[
            { value: "all", label: `All accounts (${people.length})` },
            { value: "access", label: `With access (${withAccess})` },
          ]}
        />
      </Group>

      {error && (
        <Alert color="red" title="The accounts could not be loaded" icon={<IconAlertTriangle size={18} />} mb="md">
          {error}
        </Alert>
      )}

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <Table verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Account</Table.Th>
              <Table.Th className="hidden sm:table-cell">Blog studio</Table.Th>
              <Table.Th w={230} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {matches.slice(0, shown).map((person) => {
              const isMe = person.id === myId;
              return (
                <Table.Tr key={person.id}>
                  <Table.Td>
                    <Group gap="sm" wrap="nowrap">
                      <Avatar src={person.photoUrl || null} radius="xl" size="sm" alt="" />
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900">
                          {person.name || "(no name)"}
                          {isMe && (
                            <Badge variant="light" color="blue" size="sm" ml={8}>
                              You
                            </Badge>
                          )}
                        </div>
                        <div className="truncate text-xs text-gray-500">{person.email || "(no email address)"}</div>
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td className="hidden sm:table-cell">
                    <Badge variant="light" color={person.access ? "green" : "gray"}>
                      {person.access ? "Has access" : "No access"}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {isMe ? (
                      <div className="text-xs text-gray-500">Your own account. Someone else with access can remove it.</div>
                    ) : person.access ? (
                      <Button
                        variant="subtle"
                        color="red"
                        size="xs"
                        aria-label={`Remove access for ${personLabel(person)}`}
                        onClick={() => setChange({ person, give: false })}
                      >
                        Remove access
                      </Button>
                    ) : (
                      <Button variant="default" size="xs" aria-label={`Give access to ${personLabel(person)}`} onClick={() => setChange({ person, give: true })}>
                        Give access
                      </Button>
                    )}
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
        {!loading && !error && matches.length === 0 && <div className="px-4 py-12 text-center text-gray-500">No account matches.</div>}
        {loading && (
          <Group justify="center" py="lg">
            <Loader size="sm" aria-label="Loading the accounts" />
          </Group>
        )}
      </div>

      {matches.length > shown && (
        <Group justify="center" mt="md">
          <Button variant="default" onClick={() => setShown(shown + STEP)}>
            Show {Math.min(STEP, matches.length - shown)} more
          </Button>
        </Group>
      )}

      <Modal opened={!!change} onClose={() => !busy && setChange(null)} title={change?.give ? "Give access to the Blog studio?" : "Remove access to the Blog studio?"} centered>
        {change && (
          <Stack>
            <Text size="sm">
              <strong>{personLabel(change.person)}</strong>
              {change.person.name && change.person.email ? ` (${change.person.email})` : ""}
              {change.give
                ? " will be able to write and publish posts, and to give or remove this access for other accounts."
                : " will no longer be able to use the Blog studio. The account itself stays as it is."}
            </Text>
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setChange(null)} disabled={busy}>
                Cancel
              </Button>
              <Button onClick={apply} loading={busy} color={change.give ? undefined : "red"} className={change.give ? "bg-blue-700" : undefined}>
                {change.give ? "Give access" : "Remove access"}
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </div>
  );
}
