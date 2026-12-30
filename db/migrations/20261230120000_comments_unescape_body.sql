-- Os comentários antigos foram gravados com `<`, `>` e `&` escapados. O site passou a
-- gravar o texto como foi escrito. Aplicar UMA única vez, logo depois de publicar:
-- repetir, ou demorar, altera quem escreveu `&lt;`, `&gt;` ou `&amp;` de propósito.
-- O texto que ficaria fora de 3 a 2000 caracteres é pulado.
--
-- Antes, para conferir o que vai mudar:
--
-- select id, body as atual,
--   replace(replace(replace(body, '&lt;', '<'), '&gt;', '>'), '&amp;', '&') as novo
-- from comments
-- where body ~ '&(lt|gt|amp);'
--   and char_length(replace(replace(replace(body, '&lt;', '<'), '&gt;', '>'), '&amp;', '&'))
--     between 3 and 2000;

update comments
set body = replace(replace(replace(body, '&lt;', '<'), '&gt;', '>'), '&amp;', '&')
where body ~ '&(lt|gt|amp);'
  and char_length(replace(replace(replace(body, '&lt;', '<'), '&gt;', '>'), '&amp;', '&'))
    between 3 and 2000;
