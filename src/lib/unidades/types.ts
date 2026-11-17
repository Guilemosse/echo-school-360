export type UnitStatus = "Ativa" | "Em Reforma" | "Inativa";
export type SchoolUnit = {
 id:string; nome:string; inep:string; cnpj:string; status:UnitStatus;
 modalidades:string[]; turnos:string[]; dataFundacao:string;
 endereco:{cep:string;logradouro:string;numero:string;bairro:string;cidade:string;uf:string};
 contato:{telefone:string;whatsapp:string;email:string;diretor:string;coordenador:string};
 infraestrutura:{capacidadeMaxima:number;alunosMatriculados:number;salasAula:number;laboratorios:string[];biblioteca:boolean;quadraPoliesportiva:boolean;acessibilidade:string[]};
 horarios:{matutino:string;vespertino:string;noturno:string;integral:string};
 observacoes:string; historico:{data:string;usuario:string;acao:string}[];
};
