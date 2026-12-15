-- Achat direct payé sur le site (panier mon-voyage, packs, soirée du 31) :
-- UNE seule tâche pour Rafael, kind 'confirmation_client', status 'a_valider',
-- avec un message de confirmation prêt à envoyer dans la langue du client.
-- Remplace la tâche 'reservation_payee'. Pas de lead, pas de devis.
-- Inchangés : la tâche 'reservation_en_attente' d'un panier non payé (annulée
-- automatiquement au paiement), la fiche client, push_on_site_booking et les
-- mails automatiques (queue_booking_confirmation / confirmation_outbox).

create or replace function public.booking_confirmation_draft(b public.bookings)
returns text
language plpgsql
stable
set search_path to 'public'
as $function$
declare
  lang text := lower(coalesce(nullif(b.items->0->>'language', ''), 'fr'));
  it jsonb;
  lines text := '';
  line text;
  d date;
  t text;
  n integer;
  pickup text;
  paid numeric := coalesce(b.amount_due, 0);
  rest numeric := greatest(coalesce(b.subtotal, 0) - coalesce(b.amount_due, 0), 0);
  prenom text := nullif(btrim(coalesce(b.prenom, '')), '');
  hello text; intro text; w_at text; w_pickup text; w_paid text; w_rest text; w_full text; w_question text;
  money_paid text; money_rest text;
begin
  if lang not in ('fr','en','es','pt','it','de','ru') then lang := 'fr'; end if;

  -- Montants : 140 → « 140 € » / « €140 » ; 140.5 → « 140,50 € » / « €140.50 ».
  money_paid := case when paid = trunc(paid) then trunc(paid)::text else to_char(paid, 'FM999999990.00') end;
  money_rest := case when rest = trunc(rest) then trunc(rest)::text else to_char(rest, 'FM999999990.00') end;
  if lang = 'en' then
    money_paid := '€' || money_paid; money_rest := '€' || money_rest;
  else
    money_paid := replace(money_paid, '.', ',') || ' €'; money_rest := replace(money_rest, '.', ',') || ' €';
  end if;

  case lang
    when 'en' then
      hello := 'Hello' || coalesce(' ' || prenom, '') || ',';
      intro := 'Thank you for your JEITINHO booking ' || b.reference || ', it is confirmed:';
      w_at := 'at'; w_pickup := 'pickup:'; w_paid := 'Amount paid:';
      w_rest := 'Balance due:'; w_full := 'Your booking is fully paid.';
      w_question := 'Any questions? Just reply to this message.';
    when 'es' then
      hello := 'Hola' || coalesce(' ' || prenom, '') || ',';
      intro := 'Gracias por tu reserva JEITINHO ' || b.reference || ', está confirmada:';
      w_at := 'a las'; w_pickup := 'recogida:'; w_paid := 'Importe pagado:';
      w_rest := 'Pendiente de pago:'; w_full := 'Tu reserva está pagada en su totalidad.';
      w_question := '¿Alguna pregunta? Responde simplemente a este mensaje.';
    when 'pt' then
      hello := 'Olá' || coalesce(' ' || prenom, '') || ',';
      intro := 'Obrigado pela sua reserva JEITINHO ' || b.reference || ', ela está confirmada:';
      w_at := 'às'; w_pickup := 'retirada:'; w_paid := 'Valor pago:';
      w_rest := 'Saldo a pagar:'; w_full := 'Sua reserva está totalmente paga.';
      w_question := 'Alguma dúvida? É só responder a esta mensagem.';
    when 'it' then
      hello := 'Ciao' || coalesce(' ' || prenom, '') || ',';
      intro := 'Grazie per la tua prenotazione JEITINHO ' || b.reference || ', è confermata:';
      w_at := 'alle'; w_pickup := 'ritiro:'; w_paid := 'Importo pagato:';
      w_rest := 'Saldo da pagare:'; w_full := 'La tua prenotazione è interamente saldata.';
      w_question := 'Per qualsiasi domanda, rispondi semplicemente a questo messaggio.';
    when 'de' then
      hello := 'Hallo' || coalesce(' ' || prenom, '') || ',';
      intro := 'vielen Dank für Ihre JEITINHO-Buchung ' || b.reference || ', sie ist bestätigt:';
      w_at := 'um'; w_pickup := 'Abholung:'; w_paid := 'Bezahlter Betrag:';
      w_rest := 'Noch zu zahlen:'; w_full := 'Ihre Buchung ist vollständig bezahlt.';
      w_question := 'Bei Fragen antworten Sie einfach auf diese Nachricht.';
    when 'ru' then
      hello := 'Здравствуйте' || coalesce(', ' || prenom, '') || '!';
      intro := 'Спасибо за бронирование JEITINHO ' || b.reference || ', оно подтверждено:';
      w_at := 'в'; w_pickup := 'место встречи:'; w_paid := 'Оплачено:';
      w_rest := 'Осталось оплатить:'; w_full := 'Бронирование полностью оплачено.';
      w_question := 'Если есть вопросы, просто ответьте на это сообщение.';
    else
      hello := 'Bonjour' || coalesce(' ' || prenom, '') || ',';
      intro := 'Merci pour votre réservation JEITINHO ' || b.reference || ', elle est bien confirmée :';
      w_at := 'à'; w_pickup := 'prise en charge :'; w_paid := 'Montant payé :';
      w_rest := 'Reste à payer :'; w_full := 'Votre réservation est entièrement réglée.';
      w_question := 'Pour toute question, répondez simplement à ce message.';
  end case;

  for it in select value from jsonb_array_elements(coalesce(b.items, '[]'::jsonb)) loop
    line := '• ' || coalesce(nullif(btrim(it->>'title'), ''), b.reference);

    d := case when coalesce(it->>'date', '') ~ '^\d{4}-\d{2}-\d{2}$' then (it->>'date')::date end;
    if d is not null then
      line := line || ' — ' || case
        when lang = 'en' then to_char(d, 'FMDD Mon YYYY')
        when lang in ('de','ru') then to_char(d, 'DD.MM.YYYY')
        else to_char(d, 'DD/MM/YYYY') end;
    end if;

    t := nullif(btrim(coalesce(it->>'time', '')), '');
    if t is not null then
      line := line || case when d is null then ' — ' else ' ' end || w_at || ' ' || t || case when lang = 'de' then ' Uhr' else '' end;
    end if;

    n := coalesce(case when coalesce(it->>'travelers', '') ~ '^\d+$' then (it->>'travelers')::integer end, b.nb_travelers);
    if n is not null and n > 0 then
      line := line || ' — ' || n || ' ' || case lang
        when 'en' then case when n = 1 then 'person' else 'people' end
        when 'es' then case when n = 1 then 'persona' else 'personas' end
        when 'pt' then case when n = 1 then 'pessoa' else 'pessoas' end
        when 'it' then case when n = 1 then 'persona' else 'persone' end
        when 'de' then case when n = 1 then 'Person' else 'Personen' end
        when 'ru' then 'чел.'
        else case when n = 1 then 'personne' else 'personnes' end end;
    end if;

    -- Point de prise en charge seulement s'il est connu ; « Autre » → adresse saisie.
    pickup := case
      when coalesce(it->>'pickup', '') in ('Autre', 'Other', 'Otro', 'Outro', 'Altro', 'Andere', 'Другое')
        then nullif(btrim(coalesce(it->>'pickupOther', '')), '')
      else coalesce(nullif(btrim(coalesce(it->>'pickup', '')), ''), nullif(btrim(coalesce(it->>'pickupOther', '')), ''))
    end;
    if pickup is not null then
      line := line || ' — ' || w_pickup || ' ' || pickup;
    end if;

    lines := lines || line || E'\n';
  end loop;

  return hello || E'\n\n' || intro || E'\n' || lines || E'\n'
    || w_paid || ' ' || money_paid || E'\n'
    || case when rest > 0 then w_rest || ' ' || money_rest else w_full end || E'\n\n'
    || w_question || E'\n\n'
    || 'Rafael — JEITINHO';
end;
$function$;

revoke all on function public.booking_confirmation_draft(public.bookings) from public, anon, authenticated;

create or replace function public.bookings_to_crm()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_paid boolean := lower(coalesce(new.status, '')) in ('paid','confirmed','succeeded','complete','completed','payé','paye');
  v_was_paid boolean := tg_op = 'UPDATE' and lower(coalesce(old.status, '')) in ('paid','confirmed','succeeded','complete','completed','payé','paye');
  v_client uuid;
  v_name text := trim(coalesce(new.prenom, '') || ' ' || coalesce(new.nom, ''));
begin
  -- Panier pas encore payé : tâche de suivi (annulée automatiquement au paiement).
  if tg_op = 'INSERT' and not v_paid then
    insert into crm_tasks (kind, channel, status, title, message_draft, due_at)
    select 'reservation_en_attente', 'email', 'a_valider',
           'Paiement en attente — ' || new.reference || ' — ' || v_name,
           'Bonjour ' || coalesce(new.prenom, '') || ', merci pour votre réservation JEITINHO (' || new.reference ||
           '). Le paiement n''est pas encore finalisé : souhaitez-vous que je vous renvoie le lien, ou avez-vous une question avant de confirmer ? À bientôt, Rafael — JEITINHO',
           now() + interval '24 hours'
    where not exists (select 1 from crm_tasks where title like 'Paiement en attente — ' || new.reference || '%');
  end if;

  -- Achat direct payé (acompte ou total) : une seule tâche « Confirmation client ».
  if v_paid and not v_was_paid then
    if new.email is not null then
      select id into v_client from clients where lower(email) = lower(new.email) limit 1;
      if v_client is null then
        insert into clients (full_name, email, phone, status, source)
        values (coalesce(nullif(v_name, ''), new.email), lower(new.email), new.telephone, 'client', 'jeitinho.fr/reservation')
        returning id into v_client;
      end if;
    end if;

    insert into crm_tasks (kind, channel, status, title, message_draft, due_at, client_id, dedupe_key)
    select 'confirmation_client',
           case when nullif(btrim(coalesce(new.telephone, '')), '') is not null then 'whatsapp' else 'email' end,
           'a_valider',
           'Confirmer la réservation ' || new.reference || ' — ' || coalesce(nullif(v_name, ''), new.email, ''),
           public.booking_confirmation_draft(new),
           now() + interval '2 hours', v_client, 'confirmation_client:' || new.reference
    where not exists (
      select 1 from crm_tasks
       where dedupe_key = 'confirmation_client:' || new.reference
          or title like 'Confirmer la réservation ' || new.reference || ' %'
          or title like 'Réservation payée — organiser ' || new.reference || ' %'
    );

    update crm_tasks set status = 'annule', handled_at = now()
     where status = 'a_valider' and title like 'Paiement en attente — ' || new.reference || '%';
  end if;
  return new;
end;
$function$;
