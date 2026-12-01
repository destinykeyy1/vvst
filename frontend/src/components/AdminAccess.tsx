import { type FormEvent, useState } from "react";
import { createPortal } from "react-dom";

import {
  apiAccessLogin,
  apiAccessLogout,
  apiAdminReplacePassword,
  AuthError,
} from "@/lib/api";

import { Button, Field, Input, Modal, Select } from "./ui-kit";

export function AdminAccess() {
  const [open, setOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [target, setTarget] = useState<"general" | "admin">("general");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      if (err instanceof AuthError) {
        setError(
          authenticated ? "Сеанс завершён. Войдите снова." : "Неверный пароль.",
        );
        setAuthenticated(false);
        clearPasswords();
      } else {
        setError(
          err instanceof Error ? err.message : "Ошибка соединения с сервером.",
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const clearPasswords = () => {
    setPassword("");
    setConfirmation("");
  };

  const close = () => {
    if (busy) return;
    clearPasswords();
    setOpen(false);
    if (authenticated) {
      setAuthenticated(false);
      void run(async () => {
        await apiAccessLogout("admin");
      });
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (authenticated && password !== confirmation) {
      setError("Пароли не совпадают.");
      return;
    }
    void run(async () => {
      if (!authenticated) {
        setAuthenticated(
          (await apiAccessLogin("admin", password)).authenticated,
        );
      } else {
        const status = await apiAdminReplacePassword(target, password);
        setAuthenticated(status.authenticated);
        if (target === "general") {
          window.location.reload();
        } else {
          setNotice("Пароль администратора изменён. Войдите с новым паролем.");
        }
      }
      clearPasswords();
    });
  };

  return (
    <>
      <button
        type="button"
        disabled={busy}
        className="block w-full text-left hover:text-sidebar-foreground"
        onClick={() => {
          clearPasswords();
          setAuthenticated(false);
          setTarget("general");
          setError("");
          setNotice("");
          setOpen(true);
        }}
      >
        Сменить пароль
      </button>
      {open &&
        createPortal(
          <Modal
            open
            size="sm"
            title={
              authenticated ? "Управление паролями" : "Вход администратора"
            }
            onClose={close}
          >
            <form className="space-y-4" onSubmit={submit}>
              {authenticated && (
                <Field label="Какой пароль заменить">
                  <Select
                    value={target}
                    onChange={(event) => {
                      setTarget(
                        event.target.value === "admin" ? "admin" : "general",
                      );
                      clearPasswords();
                      setError("");
                    }}
                  >
                    <option value="general">Общий пароль разделов</option>
                    <option value="admin">Пароль администратора</option>
                  </Select>
                </Field>
              )}
              <Field
                label={authenticated ? "Новый пароль" : "Пароль администратора"}
              >
                <Input
                  type="password"
                  autoComplete={
                    authenticated ? "new-password" : "current-password"
                  }
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </Field>
              {authenticated && (
                <Field label="Повторите новый пароль">
                  <Input
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                  />
                </Field>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="text-sm">
                  {notice}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                {authenticated && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={close}
                  >
                    Выйти
                  </Button>
                )}
                <Button type="submit" disabled={busy}>
                  {authenticated ? "Установить пароль" : "Войти"}
                </Button>
              </div>
            </form>
          </Modal>,
          document.body,
        )}
    </>
  );
}
