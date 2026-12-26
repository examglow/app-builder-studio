import { router } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Wordmark } from "@/components/Wordmark";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { setName as saveName, useAppState } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

type Errors = { name?: string; email?: string; password?: string };

export default function SignUpScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const saved = useAppState().name;
  const [name, setName] = useState(saved);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const emailField = useRef<TextInputInstance>(null);
  const passwordField = useRef<TextInputInstance>(null);

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  // Opened from the introduction there is nothing to go back to, so leaving lands on Home.
  const leave = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const submit = () => {
    const found: Errors = {};
    if (!name.trim()) found.name = "Add the name you want shown on your profile.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = "That doesn't look like an email address.";
    if (password.length < 8) found.password = "Use at least 8 characters.";
    setErrors(found);
    if (found.name || found.email || found.password) return;
    // Accounts are not open yet: only the name is kept, on this phone, and the person carries on as a guest.
    saveName(name.trim());
    toast.show({ message: "Accounts open soon. Your name is saved on this phone." });
    leave();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        {...keyboardScrollProps}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ ...readable, flexGrow: 1, paddingHorizontal: space.margin, paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.inset }}
      >
        <View className="flex-row items-center justify-between">
          <Wordmark size={24} />
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={leave} className="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-70">
            <Icon sf="xmark" size={18} color={c.foreground} />
          </Pressable>
        </View>

        <View className="mt-group flex-row items-center gap-inset">
          <View accessibilityLabel="Your profile picture" className="h-[72px] w-[72px] items-center justify-center rounded-full bg-secondary" style={{ borderWidth: 1.5, borderColor: c.primary }}>
            {initials ? (
              <Text weight="bold" className="text-[22px] leading-[28px]">
                {initials}
              </Text>
            ) : (
              <Icon sf="person.fill" size={32} color={c.mutedForeground} />
            )}
          </View>
          <View className="flex-1" style={{ gap: 4 }}>
            <Text variant="title" accessibilityRole="header">
              Create your account
            </Text>
            <Text variant="caption">Keep your history, favorites and coins with you.</Text>
          </View>
        </View>

        <View className="mt-group" style={{ gap: space.inset }}>
          <Field label="Name" error={errors.name}>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Mina Okafor"
              autoComplete="name"
              textContentType="name"
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => emailField.current?.focus()}
              accessibilityLabel="Name"
              className="min-h-[52px] font-sans text-[17px]"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <Input
              ref={emailField}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordField.current?.focus()}
              accessibilityLabel="Email"
              className="min-h-[52px] font-sans text-[17px]"
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <View>
              <Input
                ref={passwordField}
                value={password}
                onChangeText={setPassword}
                placeholder="At least 8 characters"
                secureTextEntry={!shown}
                autoComplete="new-password"
                textContentType="newPassword"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={submit}
                accessibilityLabel="Password"
                className="min-h-[52px] pr-[52px] font-sans text-[17px]"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={shown ? "Hide password" : "Show password"}
                onPress={() => setShown((s) => !s)}
                className="absolute bottom-0 right-0 top-0 w-[52px] items-center justify-center active:opacity-60"
              >
                <Icon sf={shown ? "eye.slash" : "eye"} size={20} color={c.mutedForeground} />
              </Pressable>
            </View>
          </Field>
        </View>

        <View style={{ flex: 1, minHeight: space.group }} />

        <Pressable accessibilityRole="button" onPress={submit} className="min-h-[54px] items-center justify-center rounded-full bg-primary active:opacity-80">
          <Text weight="bold" className="text-primary-foreground">
            Create account
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={leave} className="mt-stack min-h-[50px] items-center justify-center rounded-full active:opacity-60">
          <Text weight="medium">Continue as guest</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Text variant="caption" weight="medium">
        {label}
      </Text>
      {children}
      {error ? (
        <Text variant="caption" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
