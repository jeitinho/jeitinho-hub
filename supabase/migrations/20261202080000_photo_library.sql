-- Index des photos réelles utilisables par les agents Studio (pointeurs, pas de copie)
create table if not exists public.photo_library (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('site','drive','video','instagram')),
  ref text not null unique,           -- 'jeitinho:<chemin dépôt>' | 'drive:<fileId>' | 'video:<fileId>@<sec>'
  lieu text not null,
  tags text[] not null default '{}',
  jeitinho_reel boolean not null default false, -- vraie photo d'un tour/de l'équipe JEITINHO
  usable boolean not null default true,
  used_count int not null default 0,
  last_used_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists photo_library_tags_idx on public.photo_library using gin (tags);
alter table public.photo_library enable row level security;
drop policy if exists photo_library_manage on public.photo_library;
create policy photo_library_manage on public.photo_library for all
  using (public.can_manage(auth.uid())) with check (public.can_manage(auth.uid()));

-- Choisit la photo la moins utilisée qui a au moins un des tags, et note son usage.
create or replace function public.pick_photo(p_tags text[], p_need_jeitinho boolean default false, p_n int default 1)
returns table(ref text, lieu text, tags text[], jeitinho_reel boolean)
language sql security definer set search_path = public as $$
  with c as (
    select p.id from photo_library p
    where p.usable and (p_tags is null or p.tags && p_tags) and (not p_need_jeitinho or p.jeitinho_reel)
    order by p.jeitinho_reel desc, p.used_count, p.last_used_at nulls first, random()
    limit greatest(p_n,1)
  )
  update photo_library p set used_count = p.used_count + 1, last_used_at = now()
  from c where p.id = c.id
  returning p.ref, p.lieu, p.tags, p.jeitinho_reel;
$$;
revoke all on function public.pick_photo(text[],boolean,int) from public, anon, authenticated;
insert into public.photo_library(source,ref,lieu,tags,jeitinho_reel) values
('site','jeitinho:src/assets/baile-funk.jpg','Baile funk','{nuit,funk,favela,fete}',false),
('site','jeitinho:src/assets/culture.jpg','Culture carioca','{culture}',false),
('site','jeitinho:src/assets/exp-arraial.jpg','Arraial do Cabo','{plage,excursion,mer}',false),
('site','jeitinho:src/assets/exp-favela.jpg','Favela','{favela,tour,culture}',false),
('site','jeitinho:src/assets/exp-football.jpg','Maracanã','{foot,match,stade}',false),
('site','jeitinho:src/assets/exp-helicopter.jpg','Vol en hélicoptère','{helico,vue,aventure}',false),
('site','jeitinho:src/assets/exp-tijuca.jpg','Forêt de Tijuca','{nature,randonnee,foret}',false),
('site','jeitinho:src/assets/hero-rio.jpg','Rio, vue générale','{rio,vue,paysage}',false),
('site','jeitinho:src/assets/lapa-night.jpg','Lapa la nuit','{nuit,lapa,fete}',false),
('site','jeitinho:src/assets/nordeste.jpg','Nordeste','{nordeste,plage}',false),
('site','jeitinho:src/assets/reveillon-copacabana.jpg','Réveillon à Copacabana','{reveillon,copacabana,feu-artifice,nouvel-an}',false),
('site','jeitinho:src/assets/nordeste/aracaju.jpg','Aracaju','{nordeste,ville,plage}',false),
('site','jeitinho:src/assets/nordeste/hero.jpg','Nordeste','{nordeste,plage}',false),
('site','jeitinho:src/assets/nordeste/japaratinga.jpg','Japaratinga','{nordeste,plage}',false),
('site','jeitinho:src/assets/nordeste/mangue-seco.jpg','Mangue Seco','{nordeste,plage,dunes}',false),
('site','jeitinho:src/assets/nordeste/porto-galinhas.jpg','Porto de Galinhas','{nordeste,plage,piscines-naturelles}',false),
('site','jeitinho:src/assets/nordeste/recife.jpg','Recife','{nordeste,ville}',false),
('site','jeitinho:src/assets/nordeste/salvador.jpg','Salvador','{nordeste,ville,culture}',false),
('site','jeitinho:src/assets/nordeste/sao-cristovao.jpg','São Cristóvão','{nordeste,ville,patrimoine}',false),
('site','jeitinho:src/assets/nordeste/xingo.jpg','Canyon de Xingó','{nordeste,nature,bateau}',false),
('site','jeitinho:src/assets/rio/arraial-do-cabo.jpg','Arraial do Cabo','{plage,excursion,mer}',false),
('site','jeitinho:src/assets/rio/baile-funk.jpg','Baile funk','{nuit,funk,favela,fete}',false),
('site','jeitinho:src/assets/rio/buggy.jpg','Buggy','{aventure,dunes,excursion}',false),
('site','jeitinho:src/assets/rio/buzios.jpg','Búzios','{plage,excursion}',false),
('site','jeitinho:src/assets/rio/cagarras-hero.jpg','Ilhas Cagarras','{iles,mer,bateau}',false),
('site','jeitinho:src/assets/rio/cagarras-paddle.jpg','Ilhas Cagarras en paddle','{iles,mer,paddle}',false),
('site','jeitinho:src/assets/rio/cagarras-retour-rio.jpg','Retour des Cagarras','{iles,mer,bateau,vue}',false),
('site','jeitinho:src/assets/rio/capoeira.jpg','Capoeira','{culture,sport}',false),
('site','jeitinho:src/assets/rio/centre-historique.jpg','Centre historique','{centro,patrimoine,ville}',false),
('site','jeitinho:src/assets/rio/christ.jpg','Christ Rédempteur','{christ,corcovado,vue,incontournable}',false),
('site','jeitinho:src/assets/rio/cidade-de-deus-new.jpg','Cidade de Deus','{favela,cidade-de-deus,tour,culture}',false),
('site','jeitinho:src/assets/rio/cidade-de-deus-v2.jpg','Cidade de Deus','{favela,cidade-de-deus,tour}',false),
('site','jeitinho:src/assets/rio/cidade-de-deus.jpg','Cidade de Deus','{favela,cidade-de-deus,tour}',false),
('site','jeitinho:src/assets/rio/cidade-do-samba.jpg','Cidade do Samba','{carnaval,samba,culture}',false),
('site','jeitinho:src/assets/rio/circuit-cascades.jpg','Circuit des cascades','{nature,cascade,randonnee}',false),
('site','jeitinho:src/assets/rio/deltaplane.jpg','Deltaplane','{aventure,vol,vue}',false),
('site','jeitinho:src/assets/rio/dois-irmaos.png','Morro Dois Irmãos','{randonnee,vue,vidigal}',false),
('site','jeitinho:src/assets/rio/engenhao.jpg','Stade Nilton Santos','{foot,match,stade}',false),
('site','jeitinho:src/assets/rio/escadaria-selaron.jpg','Escadaria Selarón','{lapa,incontournable,art}',false),
('site','jeitinho:src/assets/rio/escalade.jpg','Escalade','{aventure,sport,vue}',false),
('site','jeitinho:src/assets/rio/football-hero.jpg','Match de foot','{foot,match,stade}',false),
('site','jeitinho:src/assets/rio/funk.jpg','Funk carioca','{nuit,funk,fete}',false),
('site','jeitinho:src/assets/rio/gavea-new.jpg','Pedra da Gávea','{randonnee,vue,aventure}',false),
('site','jeitinho:src/assets/rio/gavea.jpg','Pedra da Gávea','{randonnee,vue}',false),
('site','jeitinho:src/assets/rio/helico.jpg','Vol en hélicoptère','{helico,vue,aventure}',false),
('site','jeitinho:src/assets/rio/horto.jpg','Horto','{nature,cascade}',false),
('site','jeitinho:src/assets/rio/ilha-gigoia.jpg','Ilha da Gigóia','{iles,nature,bateau,mangrove}',false),
('site','jeitinho:src/assets/rio/ilha-grande.jpg','Ilha Grande','{iles,plage,excursion}',false),
('site','jeitinho:src/assets/rio/ilhas-cagarras-praia.jpg','Ilhas Cagarras','{iles,mer,plage}',false),
('site','jeitinho:src/assets/rio/ilhas-cagarras.jpg','Ilhas Cagarras','{iles,mer}',false),
('site','jeitinho:src/assets/rio/jetski-new.jpg','Jet-ski','{mer,aventure}',false),
('site','jeitinho:src/assets/rio/jetski.jpg','Jet-ski','{mer,aventure}',false),
('site','jeitinho:src/assets/rio/jiu-jitsu.jpg','Jiu-jitsu','{sport,culture}',false),
('site','jeitinho:src/assets/rio/kitesurf.jpg','Kitesurf','{mer,sport}',false),
('site','jeitinho:src/assets/rio/maracana-stadium.jpg','Maracanã','{foot,match,stade}',false),
('site','jeitinho:src/assets/rio/maracana.jpg','Maracanã','{foot,match,stade}',false),
('site','jeitinho:src/assets/rio/mirante-dona-marta.jpg','Mirante Dona Marta','{vue,favela,incontournable}',false),
('site','jeitinho:src/assets/rio/moqueca.jpg','Moqueca','{gastronomie}',false),
('site','jeitinho:src/assets/rio/mosteiro-sao-bento.jpg','Mosteiro de São Bento','{centro,patrimoine,eglise}',false),
('site','jeitinho:src/assets/rio/motocross.jpg','Motocross','{aventure,sport}',false),
('site','jeitinho:src/assets/rio/nilton-santos-stadium.jpg','Stade Nilton Santos','{foot,match,stade}',false),
('site','jeitinho:src/assets/rio/pain-de-sucre.jpg','Pain de Sucre','{pao-de-acucar,urca,vue,incontournable}',false),
('site','jeitinho:src/assets/rio/parachute.jpg','Saut en parachute','{aventure,vol}',false),
('site','jeitinho:src/assets/rio/parapente-new.jpg','Parapente','{aventure,vol,vue}',false),
('site','jeitinho:src/assets/rio/parapente.jpg','Parapente','{aventure,vol,vue}',false),
('site','jeitinho:src/assets/rio/parasail-new.jpg','Parachute ascensionnel','{mer,aventure}',false),
('site','jeitinho:src/assets/rio/paraty.jpg','Paraty','{excursion,patrimoine,ville}',false),
('site','jeitinho:src/assets/rio/parque-lage.jpg','Parque Lage','{nature,patrimoine,incontournable}',false),
('site','jeitinho:src/assets/rio/pedra-do-sal.webp','Pedra do Sal','{samba,nuit,centro,culture}',false),
('site','jeitinho:src/assets/rio/plongee.jpg','Plongée','{mer,aventure}',false),
('site','jeitinho:src/assets/rio/ppg.jpg','Pavão-Pavãozinho','{favela,vue}',false),
('site','jeitinho:src/assets/rio/quad.jpg','Quad','{aventure}',false),
('site','jeitinho:src/assets/rio/rocinha.jpg','Rocinha','{favela,rocinha,tour,culture}',false),
('site','jeitinho:src/assets/rio/samba-new.jpg','Samba','{carnaval,samba,culture}',false),
('site','jeitinho:src/assets/rio/samba.jpg','Samba','{carnaval,samba,culture}',false),
('site','jeitinho:src/assets/rio/sambodrome-champions.jpg','Sambódromo','{carnaval,sambodromo}',false),
('site','jeitinho:src/assets/rio/santa-marta.jpg','Santa Marta','{favela,vue,tour}',false),
('site','jeitinho:src/assets/rio/stand-de-tir.jpg','Stand de tir','{tir,activite}',false),
('site','jeitinho:src/assets/rio/surf.jpg','Surf','{plage,mer,sport}',false),
('site','jeitinho:src/assets/rio/tavares-bastos.jpg','Tavares Bastos','{favela,tour}',false),
('site','jeitinho:src/assets/rio/telegrafo.jpg','Pedra do Telégrafo','{randonnee,vue}',false),
('site','jeitinho:src/assets/rio/urca.jpg','Urca','{urca,coucher-soleil,vue}',false),
('site','jeitinho:src/assets/rio/vidigal.jpg','Vidigal','{favela,vue}',false),
('site','jeitinho:src/assets/team/rafael-founder.jpg','Rafael, fondateur et guide','{rafael,guide,portrait}',true)
on conflict (ref) do nothing;
