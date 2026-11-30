
import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

registerLocaleData(localePt, 'pt-BR');

import { MovimentacaoService, Movimentacao } from './services/movimentacao';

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
  coresCategorias: Record<string, string> = {
    'Alimentação': '#E99A63',
    'Moradia': '#9B79C7',
    'Transporte': '#4B9C91',
    'Saúde': '#D97880',
    'Lazer': '#E7B84F',
    'Educação': '#6F9B67',
    'Outros': '#99948A',
    'Trabalho': '#648BC4'
  };
  categoriaFiltro: string = 'Todas';

  descricao: string = '';
  tipo: 'receita' | 'despesa' = 'receita';
  categoria: string = '';
  valor: string = '';
  data: string = this.obterDataLocal();

  mostrarSucesso: boolean = false;
  salvando: boolean = false;

  // Identifica se estamos editando uma movimentação
  movimentacaoEditandoId: string | null = null;

  constructor(
    private movimentacaoService: MovimentacaoService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {
    this.listarMovimentacoes();
  }

  obterDataLocal(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }

  // Lista as movimentações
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
          this.limparFormulario();
          this.exibirSucesso();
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

  // Prepara o formulário para editar
  editarMovimentacao(movimentacao: Movimentacao): void {
    if (movimentacao._id === undefined) {
      return;
    }

    this.ngZone.run(() => {
      this.movimentacaoEditandoId = movimentacao._id ?? null;

      this.descricao = movimentacao.descricao;
      this.tipo = movimentacao.tipo;
      this.categoria = movimentacao.categoria;
      this.valor = String(movimentacao.valor);

      this.data = String(movimentacao.data).slice(0, 10);

      this.cdr.detectChanges();
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Salva as alterações
  salvarEdicao(): void {
    if (this.salvando || !this.movimentacaoEditandoId) {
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

    const movimentacaoAtualizada: Movimentacao = {
      descricao: this.descricao.trim(),
      tipo: this.tipo,
      categoria: this.categoria,
      valor: valorNumerico,
      data: this.data
    };

    this.salvando = true;
    this.cdr.detectChanges();

    this.movimentacaoService.editar(
      this.movimentacaoEditandoId,
      movimentacaoAtualizada
    ).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.salvando = false;
          this.movimentacaoEditandoId = null;
          this.limparFormulario();
          this.exibirSucesso();
          this.listarMovimentacoes();
        });
      },
      error: (erro) => {
        this.ngZone.run(() => {
          this.salvando = false;
          this.cdr.detectChanges();
          console.error('Erro ao editar:', erro);
          alert('Não foi possível editar a movimentação.');
        });
      }
    });
  }

  // Cancela a edição
  cancelarEdicao(): void {
    this.movimentacaoEditandoId = null;
    this.limparFormulario();
  }

  // Exclui uma movimentação
  excluirMovimentacao(id?: string): void {
    if (!id) {
      return;
    }

    const confirmar = confirm(
      'Tem certeza que deseja excluir esta movimentação?'
    );

    if (!confirmar) {
      return;
    }

    this.movimentacaoService.excluir(id).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.listarMovimentacoes();
          this.cdr.detectChanges();
          this.exibirSucesso();
        });
      },
      error: (erro) => {
        console.error('Erro ao excluir:', erro);
        alert('Não foi possível excluir a movimentação.');
      }
    });
  }

  // Limpa os campos do formulário
  limparFormulario(): void {
    this.descricao = '';
    this.tipo = 'receita';
    this.categoria = '';
    this.valor = '';
    this.data = this.obterDataLocal();
    this.cdr.detectChanges();
  }

  // Exibe a notificação de sucesso
  exibirSucesso(): void {
    this.mostrarSucesso = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.mostrarSucesso = false;
      this.cdr.detectChanges();
    }, 3500);
  }

  // Soma as receitas
  get totalReceitas(): number {
    return this.movimentacoes
      .filter(m => m.tipo === 'receita')
      .reduce((total, m) => total + m.valor, 0);
  }

  // Soma as despesas
  get totalDespesas(): number {
    return this.movimentacoes
      .filter(m => m.tipo === 'despesa')
      .reduce((total, m) => total + m.valor, 0);
  }

  // Calcula o saldo atual
  get saldoAtual(): number {
    return this.totalReceitas - this.totalDespesas;
  }

  // Filtra por categoria
  get movimentacoesFiltradas(): Movimentacao[] {
    if (this.categoriaFiltro === 'Todas') {
      return this.movimentacoes;
    }

    return this.movimentacoes.filter(
      movimentacao => movimentacao.categoria === this.categoriaFiltro
    );
  }


  // Calcula o total de despesas de cada categoria GRÁFICO DE PIZZA
  get despesasPorCategoria(): { categoria: string; total: number }[] {
    const categorias = [
      'Alimentação',
      'Moradia',
      'Transporte',
      'Saúde',
      'Lazer',
      'Educação',
      'Outros',
      'Trabalho'
    ];

    return categorias
      .map(categoria => ({
        categoria,
        total: this.movimentacoes
          .filter(m => m.tipo === 'despesa' && m.categoria === categoria)
          .reduce((soma, m) => soma + m.valor, 0)
      }))
      .filter(item => item.total > 0);
  }

  // Soma todas as despesas utilizadas no gráfico
  get totalDespesasGrafico(): number {
    return this.despesasPorCategoria
      .reduce((soma, item) => soma + item.total, 0);
  }

  // Calcula a porcentagem de cada categoria
  calcularPorcentagem(valor: number): number {

    if (this.totalDespesasGrafico === 0) {
      return 0;
    }


    return (valor / this.totalDespesasGrafico) * 100;
  }

  get gradienteGrafico(): string {
    let acumulado = 0;

    const fatias = this.despesasPorCategoria.map(item => {
      const inicio = acumulado;
      acumulado += this.calcularPorcentagem(item.total);

      return `${this.coresCategorias[item.categoria]} ${inicio}% ${acumulado}%`;
    });

    return fatias.length
      ? `conic-gradient(${fatias.join(', ')})`
      : '#E9E5DA';
  }

}
