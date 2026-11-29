import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

registerLocaleData(localePt, 'pt-BR');

import { MovimentacaoService, Movimentacao } from './services/movimentacao';
import { ConfiguracaoService } from './services/configuracao';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  hoje: string = new Date().toLocaleDateString('pt-BR');

  movimentacoes: Movimentacao[] = [];
  categoriaFiltro: string = 'Todas';

  saldoInicial: number = 0;
  saldoInicialInput: string = '';

  descricao: string = '';
  tipo: 'receita' | 'despesa' = 'receita';
  categoria: string = '';
  valor: string = '';
  data: string = this.obterDataLocal();

  mostrarSucesso: boolean = false;
  salvando: boolean = false;

  constructor(
    private movimentacaoService: MovimentacaoService,
    private configuracaoService: ConfiguracaoService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {
    this.listarMovimentacoes();
    this.buscarSaldoInicial();
  }

  // Obtém a data local sem problemas de fuso horário
  obterDataLocal(): string {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }

  // Lista as movimentações cadastradas
  listarMovimentacoes(): void {
    this.movimentacaoService.listar().subscribe({
      next: (dados) => {
        this.ngZone.run(() => {
          this.movimentacoes = dados;
          this.cdr.detectChanges();
        });
      },
      error: (erro) => {
        console.error('Erro ao buscar movimentações:', erro);
      }
    });
  }

  // Busca o saldo inicial salvo
  buscarSaldoInicial(): void {
    this.configuracaoService.buscarSaldoInicial().subscribe({
      next: (dados) => {
        this.saldoInicial = dados.saldoInicial;
        this.saldoInicialInput = String(dados.saldoInicial);
      },
      error: (erro) => {
        console.error('Erro ao buscar saldo inicial:', erro);
      }
    });
  }

  // Salva o saldo inicial
  salvarSaldoInicial(): void {
    const saldo = Number(
      this.saldoInicialInput.trim().replace(',', '.')
    );

    if (
      this.saldoInicialInput.trim() === '' ||
      !Number.isFinite(saldo) ||
      saldo < 0
    ) {
      alert('Informe um saldo inicial válido.');
      return;
    }

    this.configuracaoService.salvarSaldoInicial(saldo).subscribe({
      next: (dados) => {
        this.saldoInicial = dados.saldoInicial;
        this.saldoInicialInput = String(dados.saldoInicial);
        alert('Saldo inicial salvo com sucesso!');
      },
      error: (erro) => {
        console.error('Erro ao salvar saldo inicial:', erro);
        alert('Não foi possível salvar o saldo inicial.');
      }
    });
  }

  // Cadastra uma nova movimentação
  cadastrarMovimentacao(): void {

    if (this.salvando) {
      return;
    }

    const valorNumerico = Number(
      this.valor.trim().replace(',', '.')
    );

    if (
      this.descricao.trim() === '' ||
      this.categoria === '' ||
      this.data === '' ||
      this.valor.trim() === '' ||
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0
    ) {
      alert('Preencha todos os campos corretamente.');
      return;
    }

    this.salvando = true;
    this.cdr.detectChanges();

    const novaMovimentacao: Movimentacao = {
      descricao: this.descricao.trim(),
      tipo: this.tipo,
      categoria: this.categoria,
      valor: valorNumerico,
      data: this.data
    };

    this.movimentacaoService.cadastrar(novaMovimentacao).subscribe({

      next: () => {
        this.ngZone.run(() => {

          this.salvando = false;

          this.descricao = '';
          this.tipo = 'receita';
          this.categoria = '';
          this.valor = '';
          this.data = this.obterDataLocal();

          this.mostrarSucesso = true;

          setTimeout(() => {
            this.mostrarSucesso = false;
            this.cdr.detectChanges();
          }, 3500);

          this.cdr.detectChanges();

          this.listarMovimentacoes();
        });
      },

      error: (erro) => {
        this.ngZone.run(() => {
          this.salvando = false;
          this.cdr.detectChanges();

          console.error('Erro ao cadastrar:', erro);
          alert('Não foi possível cadastrar a movimentação.');
        });
      }

    });
  }
  // Soma todas as receitas
  get totalReceitas(): number {
    return this.movimentacoes
      .filter(m => m.tipo === 'receita')
      .reduce((total, m) => total + m.valor, 0);
  }

  // Soma todas as despesas
  get totalDespesas(): number {
    return this.movimentacoes
      .filter(m => m.tipo === 'despesa')
      .reduce((total, m) => total + m.valor, 0);
  }

  // Calcula o saldo atual
  get saldoAtual(): number {
    return this.saldoInicial + this.totalReceitas - this.totalDespesas;
  }

  // Filtra movimentações por categoria
  get movimentacoesFiltradas(): Movimentacao[] {
    if (this.categoriaFiltro === 'Todas') {
      return this.movimentacoes;
    }

    return this.movimentacoes.filter(
      movimentacao => movimentacao.categoria === this.categoriaFiltro
    );
  }
}
